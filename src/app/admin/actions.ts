"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, users, plans } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { activatePlan } from "@/lib/billing";
import { SAMPLE_PLANS } from "@/lib/sample-plans";

const back = (path: string, key: "ok" | "error", msg: string): never =>
  redirect(`${path}?${key}=${encodeURIComponent(msg)}`);

const num = (v: FormDataEntryValue | null) => Math.max(0, Math.round(Number(v ?? 0) || 0));

export async function savePlan(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  const values = {
    name: String(form.get("name") ?? "").trim(),
    description: String(form.get("description") ?? "").trim(),
    priceMonthly: num(form.get("priceMonthly")),
    priceYearly: num(form.get("priceYearly")),
    contactLimit: num(form.get("contactLimit")),
    monthlyMessageLimit: num(form.get("monthlyMessageLimit")),
    features: String(form.get("features") ?? "").trim(),
    popular: form.get("popular") === "on",
    active: form.get("active") === "on",
    sortOrder: num(form.get("sortOrder")),
  };
  if (!values.name) back("/admin/plans", "error", "Plan ka naam daalein");
  if (id) await db.update(plans).set(values).where(eq(plans.id, id));
  else await db.insert(plans).values(values);
  back("/admin/plans", "ok", `Plan "${values.name}" save ho gaya`);
}

export async function setUserStatus(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get("id"));
  const status = form.get("status") === "blocked" ? "blocked" : "active";
  if (id === admin.id) back("/admin/users", "error", "Aap khud ko block nahi kar sakte");
  await db.update(users).set({ status }).where(eq(users.id, id));
  back("/admin/users", "ok", `User ${status === "blocked" ? "block" : "unblock"} ho gaya`);
}

export async function assignPlan(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id"));
  const planId = String(form.get("planId") ?? "");
  const days = num(form.get("days"));
  if (!planId) {
    await db.update(users).set({ planId: null, planExpiresAt: null }).where(eq(users.id, id));
    back("/admin/users", "ok", "Plan hata diya");
  }
  if (days < 1) back("/admin/users", "error", "Din (days) 1 ya zyada daalein");
  await activatePlan(id, planId, days);
  back("/admin/users", "ok", `Plan ${days} din ke liye de diya`);
}

export async function setRole(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get("id"));
  const role = form.get("role") === "admin" ? "admin" : "user";
  if (id === admin.id) back("/admin/users", "error", "Apna role khud nahi badal sakte");
  await db.update(users).set({ role }).where(eq(users.id, id));
  back("/admin/users", "ok", "Role update ho gaya");
}

export async function seedSamplePlans() {
  await requireAdmin();
  const existing = await db.select({ id: plans.id }).from(plans).limit(1);
  if (existing.length) back("/admin/plans", "error", "Plans pehle se hain, sample nahi jode");
  await db.insert(plans).values(
    SAMPLE_PLANS.map(({ id: _id, ...p }, i) => ({ ...p, active: true, sortOrder: i })),
  );
  back("/admin/plans", "ok", "Starter, Growth aur Pro plans add ho gaye. Price apne hisaab se badal lein.");
}
