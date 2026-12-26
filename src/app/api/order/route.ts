import { randomUUID } from "crypto";

import { getAuthSession } from "@/lib/auth";
import { getRazorpay } from "@/lib/razorpay";

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session) return new Response("Unauthorized", { status: 401 });

  const { amount } = await req.json();

  if (typeof amount !== "number" || !(amount > 0))
    return new Response("Invalid amount", { status: 400 });

  const razorpay = getRazorpay();

  // Create an order -> generate the OrderID -> Send it to the Front-end
  const payment_capture = 1;
  const currency = "INR";

  const options = {
    amount: Math.round(amount * 100).toString(),
    currency,
    receipt: randomUUID(),
    payment_capture,
  };

  try {
    const response = await razorpay.orders.create(options);

    return new Response(
      JSON.stringify({
        id: response.id,
        currency: response.currency,
        amount: response.amount,
      }),
    );
  } catch (err) {
    return new Response("Something went wrong", { status: 500 });
  }
}
