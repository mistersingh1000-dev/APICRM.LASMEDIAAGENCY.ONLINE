import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db, plans, payments } from "@/db";
import { getUser } from "@/lib/auth";
import { createOrder, publicKeyId } from "@/lib/razorpay";

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Login karein" }, { status: 401 });
  const { planId, period } = await req.json().catch(() => ({}));
  if (period !== "monthly" && period !== "yearly") return NextResponse.json({ error: "Invalid period" }, { status: 400 });
  const [plan] = await db.select().from(plans).where(and(eq(plans.id, String(planId)), eq(plans.active, true))).limit(1);
  if (!plan) return NextResponse.json({ error: "Plan nahi mila" }, { status: 404 });

  const amount = period === "yearly" ? plan.priceYearly : plan.priceMonthly;
  try {
    const order = await createOrder(amount, `u_${user.id.slice(0, 8)}_${Date.now()}`);
    await db.insert(payments).values({ userId: user.id, planId: plan.id, period, amount, razorpayOrderId: order.id });
    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      keyId: publicKeyId(),
      description: `${plan.name} (${period})`,
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
