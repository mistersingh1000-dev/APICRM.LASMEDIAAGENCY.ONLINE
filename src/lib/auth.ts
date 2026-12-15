import { cache } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, users, plans, type User, type Plan } from "@/db";
import { readSession } from "./session";

export const getUser = cache(async (): Promise<User | null> => {
  const id = await readSession();
  if (!id) return null;
  const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!user || user.status !== "active") return null;
  return user;
});

export async function requireUser(): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/app");
  return user;
}

export function hasActivePlan(user: User): boolean {
  return !!user.planId && !!user.planExpiresAt && user.planExpiresAt.getTime() > Date.now();
}

export async function getActivePlan(user: User): Promise<Plan | null> {
  if (!hasActivePlan(user)) return null;
  const [plan] = await db.select().from(plans).where(eq(plans.id, user.planId!)).limit(1);
  return plan ?? null;
}
