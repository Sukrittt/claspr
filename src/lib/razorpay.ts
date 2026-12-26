import "server-only";
import Razorpay from "razorpay";
import { createHmac, timingSafeEqual } from "crypto";

export const getRazorpay = () =>
  new Razorpay({
    key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  });

/** https://razorpay.com/docs/payments/server-integration/nodejs/payment-gateway/build-integration */
export function isValidPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string,
) {
  const expected = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(`${orderId}|${paymentId}`)
    .digest();
  const received = new Uint8Array(Buffer.from(signature, "hex"));

  return (
    received.length === expected.length && timingSafeEqual(received, new Uint8Array(expected))
  );
}
