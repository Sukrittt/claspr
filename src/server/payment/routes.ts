import { z } from "zod";
import { TRPCError } from "@trpc/server";

import { db } from "@/lib/db";
import { NovuEvent, novu } from "@/lib/novu";
import { privateProcedure } from "@/server/trpc";
import { pricingStrategy } from "@/config/ai";
import { getRazorpay, isValidPaymentSignature } from "@/lib/razorpay";

/**
 * To make a payment and add credits to the user's account.
 *
 * @param {object} input - The input parameters for making a payment.
 * @param {enum} input.amount - The amount to be paid.
 * @param {enum} input.credits - The credits to be added to the user's account.
 */
export const makePayment = privateProcedure
  .input(
    z.object({
      razorpay_payment_id: z.string(),
      razorpay_order_id: z.string(),
      razorpay_signature: z.string(),
    }),
  )
  .mutation(async ({ input, ctx }) => {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature } =
      input;

    const isValid = isValidPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    );

    if (!isValid) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "We couldn't verify this payment.",
      });
    }

    const [order, user, existingPayment] = await Promise.all([
      getRazorpay().orders.fetch(razorpay_order_id),
      db.user.findUnique({
        where: { id: ctx.userId },
        select: { role: true },
      }),
      db.payment.findFirst({
        where: { razorpay_order_id },
        select: { id: true },
      }),
    ]);

    if (!user?.role || existingPayment) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "This payment has already been processed.",
      });
    }

    // Trust what was actually paid, not what the browser says was paid.
    const paid = Number(order.amount) / 100;
    const amount = Math.round(paid);
    const credits = Math.round(paid / pricingStrategy[user.role].perCredit);

    await db.$transaction([
      db.user.update({
        where: { id: ctx.userId },
        data: {
          credits: {
            increment: credits,
          },
        },
      }),
      db.payment.create({
        data: {
          razorpay_payment_id,
          razorpay_order_id,
          razorpay_signature,
          amount,
          credits,
          userId: ctx.userId,
        },
      }),
    ]);

    const novuPromises = [
      novu.trigger(NovuEvent.Claspr, {
        to: {
          subscriberId: ctx.userId,
          email: ctx.email ?? "",
          firstName: ctx.username ?? "",
        },
        payload: {
          message: `We have received your payment of ${amount.toLocaleString()} INR.`,
          url: "PAYMENT_HISTORY",
        },
      }),
      novu.trigger(NovuEvent.Claspr, {
        to: {
          subscriberId: ctx.userId,
          email: ctx.email ?? "",
          firstName: ctx.username ?? "",
        },
        payload: {
          message: `You have received ${credits} credit${(credits ?? 0) === 1 ? "s" : ""}.`,
        },
      }),
    ];

    await Promise.all(novuPromises);

    return { credits };
  });

/**
 * To get the payment history of the user.
 */
export const getPaymentHistory = privateProcedure.query(async ({ ctx }) => {
  return db.payment.findMany({
    where: {
      userId: ctx.userId,
    },
    select: {
      id: true,
      razorpay_order_id: true,
      amount: true,
      credits: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
});
