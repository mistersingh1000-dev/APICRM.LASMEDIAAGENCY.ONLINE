"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db, users } from "@/db";
import { createSession, destroySession } from "@/lib/session";
import { adminEmails } from "@/lib/config";

export type FormState = { error?: string } | undefined;

const signupSchema = z
  .object({
    name: z.string().trim().min(2, "Naam kam se kam 2 letters ka ho"),
    email: z.string().trim().toLowerCase().email("Email sahi nahi hai"),
    phone: z.string().trim().max(20).optional(),
    password: z.string().min(8, "Password kam se kam 8 characters ka ho"),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "Dono password same nahi hain", path: ["confirm"] });

export async function signup(_: FormState, form: FormData): Promise<FormState> {
  const parsed = signupSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email, phone, password } = parsed.data;

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) return { error: "Is email se account pehle se bana hai. Login karein." };

  const [user] = await db
    .insert(users)
    .values({
      name,
      email,
      phone: phone || null,
      passwordHash: await bcrypt.hash(password, 10),
      role: adminEmails().includes(email) ? "admin" : "user",
    })
    .returning({ id: users.id, role: users.role });

  await createSession(user.id);
  redirect(user.role === "admin" ? "/admin" : "/app");
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "Email ya password galat hai" };
  }
  if (user.status !== "active") return { error: "Aapka account block hai. Support se baat karein." };
  if (user.role !== "admin" && adminEmails().includes(email)) {
    await db.update(users).set({ role: "admin" }).where(eq(users.id, user.id));
    user.role = "admin";
  }
  await createSession(user.id);
  redirect(user.role === "admin" ? "/admin" : "/app");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
