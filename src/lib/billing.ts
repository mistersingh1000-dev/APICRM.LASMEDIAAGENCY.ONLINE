import { eq } from "drizzle-orm";
import { db, users } from "@/db";

/** Extend (or start) a user's plan. Same plan stacks on top of remaining days. */
export async function activatePlan(userId: string, planId: string, period: "monthly" | "yearly" | number) {
  const [u] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!u) return;
  const days = typeof period === "number" ? period : period === "yearly" ? 365 : 30;
  const now = Date.now();
  const base = u.planId === planId && u.planExpiresAt && u.planExpiresAt.getTime() > now ? u.planExpiresAt.getTime() : now;
  await db
    .update(users)
    .set({ planId, planExpiresAt: new Date(base + days * 86400_000) })
    .where(eq(users.id, userId));
}
