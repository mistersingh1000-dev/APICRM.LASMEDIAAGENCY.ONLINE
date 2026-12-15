import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, payments } from "@/db";
import { getUser } from "@/lib/auth";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { activatePlan } from "@/lib/billing";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Login karein" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const orderId = String(body.razorpay_order_id ?? "");
  const paymentId = String(body.razorpay_payment_id ?? "");
  const signature = String(body.razorpay_signature ?? "");

  const [pay] = await db
    .select()
    .from(payments)
    .where(and(eq(payments.razorpayOrderId, orderId), eq(payments.userId, user.id)))
    .limit(1);
  if (!pay) return NextResponse.json({ error: "Order nahi mila" }, { status: 404 });
  if (pay.status === "paid") return NextResponse.json({ ok: true });
  if (!verifyPaymentSignature(orderId, paymentId, signature)) {
    await db.update(payments).set({ status: "failed" }).where(eq(payments.id, pay.id));
    return NextResponse.json({ error: "Signature mismatch" }, { status: 400 });
  }
  // Only the request that flips created -> paid activates the plan (no double credit).
  const updated = await db
    .update(payments)
    .set({ status: "paid", razorpayPaymentId: paymentId })
    .where(and(eq(payments.id, pay.id), eq(payments.status, "created")))
    .returning({ id: payments.id });
  if (updated.length) await activatePlan(user.id, pay.planId, pay.period);
  return NextResponse.json({ ok: true });
}
