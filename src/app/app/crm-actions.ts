"use server";

import { randomBytes } from "crypto";
import { redirect } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { db, contacts, botRules, botSettings, templates } from "@/db";
import { requireUser, getActivePlan } from "@/lib/auth";
import { normalizePhone } from "@/lib/phone";
import { getUsage } from "@/lib/usage";
import { STAGES, type Stage } from "@/lib/bot";

const back = (path: string, key: "ok" | "error", msg: string): never =>
  redirect(`${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(msg)}`);

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const isStage = (s: string): s is Stage => (STAGES as readonly string[]).includes(s);
const buttonsFrom = (raw: string) =>
  raw.split(/[\n|,]/).map((b) => b.trim().slice(0, 20)).filter(Boolean).slice(0, 3);

async function ensureSettings(userId: string) {
  await db.insert(botSettings).values({ userId }).onConflictDoNothing();
}

/* ---------------- Leads ---------------- */

export async function addLead(form: FormData) {
  const user = await requireUser();
  const phone = normalizePhone(str(form, "phone"));
  if (!phone) back("/app/leads", "error", "Mobile number sahi nahi hai");
  const plan = await getActivePlan(user);
  if (!plan && user.role !== "admin") back("/app/leads", "error", "Lead add karne ke liye active plan chahiye");
  if (plan) {
    const usage = await getUsage(user.id);
    if (usage.contacts + 1 > plan.contactLimit) back("/app/leads", "error", `Plan limit: ${plan.contactLimit} contacts`);
  }
  const stage = str(form, "stage");
  const followUp = str(form, "followUpAt");
  await db.insert(contacts).values({
    userId: user.id,
    phone: phone!,
    name: str(form, "name"),
    source: str(form, "source") || "manual",
    notes: str(form, "notes"),
    stage: isStage(stage) ? stage : "new",
    followUpAt: followUp ? new Date(followUp + "+05:30") : null,
  }).onConflictDoUpdate({
    target: [contacts.userId, contacts.phone],
    set: { name: sql`case when excluded.name = '' then contacts.name else excluded.name end`, stage: sql`excluded.stage` },
  });
  back("/app/leads", "ok", "Lead save ho gayi");
}

export async function moveLead(form: FormData) {
  const user = await requireUser();
  const id = str(form, "id");
  const stage = str(form, "stage");
  if (!isStage(stage)) back("/app/leads", "error", "Stage galat hai");
  await db.update(contacts).set({ stage: stage as Stage }).where(and(eq(contacts.id, id), eq(contacts.userId, user.id)));
  redirect(str(form, "return") || "/app/leads");
}

export async function updateLead(form: FormData) {
  const user = await requireUser();
  const id = str(form, "id");
  const stage = str(form, "stage");
  const followUp = str(form, "followUpAt");
  const tags = str(form, "tags").split(/[;,|]/).map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 10);
  const pause = str(form, "bot");
  await db.update(contacts).set({
    name: str(form, "name"),
    notes: str(form, "notes"),
    tags,
    ...(isStage(stage) ? { stage } : {}),
    followUpAt: followUp ? new Date(followUp + "+05:30") : null,
    botPausedUntil: pause === "off" ? new Date("2999-01-01") : pause === "on" ? null : undefined,
  }).where(and(eq(contacts.id, id), eq(contacts.userId, user.id)));
  back(`/app/leads?id=${id}`, "ok", "Lead update ho gayi");
}

/* ---------------- Chatbot ---------------- */

export async function saveRule(form: FormData) {
  const user = await requireUser();
  const id = str(form, "id");
  const keywords = str(form, "keywords").toLowerCase();
  const reply = str(form, "reply");
  if (!keywords || !reply) back("/app/chatbot", "error", "Keywords aur reply dono zaroori hain");
  const stage = str(form, "setStage");
  const values = {
    keywords,
    matchType: str(form, "matchType") === "exact" ? ("exact" as const) : ("contains" as const),
    reply: reply.slice(0, 1000),
    buttons: buttonsFrom(str(form, "buttons")),
    addTag: str(form, "addTag").toLowerCase() || null,
    setStage: isStage(stage) ? stage : null,
    sortOrder: Number(str(form, "sortOrder")) || 0,
    active: form.get("active") === "on",
  };
  if (id) {
    await db.update(botRules).set(values).where(and(eq(botRules.id, id), eq(botRules.userId, user.id)));
  } else {
    const [{ n }] = (await db.execute<{ n: number }>(sql`select count(*)::int as n from bot_rules where user_id = ${user.id}`)).rows;
    if (n >= 200) back("/app/chatbot", "error", "Max 200 rules");
    await db.insert(botRules).values({ userId: user.id, ...values });
  }
  back("/app/chatbot", "ok", "Rule save ho gaya");
}

export async function deleteRule(form: FormData) {
  const user = await requireUser();
  await db.delete(botRules).where(and(eq(botRules.id, str(form, "id")), eq(botRules.userId, user.id)));
  back("/app/chatbot", "ok", "Rule delete ho gaya");
}

export async function addSampleRules() {
  const user = await requireUser();
  const samples = [
    { keywords: "hi,hello,hey,namaste,hii", reply: "Namaste! 🙏 Aapka swagat hai. Aap kis cheez ke baare mein jaanna chahte hain?", buttons: ["Price", "Services", "Talk to team"], matchType: "exact" as const },
    { keywords: "price,rate,kitna,cost,plans", reply: "Hamare plans aur price ki jaankari ke liye ye dekhein. Kya main aapke liye demo book karun?", buttons: ["Book demo", "Talk to team"], setStage: "interested" as const, addTag: "price-enquiry" },
    { keywords: "book demo,demo", reply: "Bahut badhiya! Apna naam aur convenient time bata dijiye, team aapko call karegi.", setStage: "interested" as const, addTag: "demo" },
    { keywords: "talk to team,call,human,agent", reply: "Zaroor! Hamari team jaldi aapse contact karegi. 🙂", addTag: "needs-human" },
  ];
  await db.insert(botRules).values(samples.map((s, i) => ({ userId: user.id, sortOrder: i, buttons: [], ...s })));
  back("/app/chatbot", "ok", "Sample rules add ho gaye. Apne hisaab se edit kar lein.");
}

export async function saveBotSettings(form: FormData) {
  const user = await requireUser();
  await ensureSettings(user.id);
  await db.update(botSettings).set({
    botEnabled: form.get("botEnabled") === "on",
    welcomeEnabled: form.get("welcomeEnabled") === "on",
    welcomeText: str(form, "welcomeText").slice(0, 1000),
    welcomeButtons: buttonsFrom(str(form, "welcomeButtons")),
    updatedAt: new Date(),
  }).where(eq(botSettings.userId, user.id));
  back("/app/chatbot", "ok", "Chatbot settings save ho gayi");
}

/* ---------------- AI & Automation ---------------- */

export async function saveAiSettings(form: FormData) {
  const user = await requireUser();
  await ensureSettings(user.id);
  await db.update(botSettings).set({
    aiEnabled: form.get("aiEnabled") === "on",
    businessInfo: str(form, "businessInfo").slice(0, 8000),
    aiTone: str(form, "aiTone").slice(0, 100) || "friendly",
    aiHandoffText: str(form, "aiHandoffText").slice(0, 500),
    updatedAt: new Date(),
  }).where(eq(botSettings.userId, user.id));
  back("/app/automation", "ok", "AI settings save ho gayi");
}

export async function saveFollowupSettings(form: FormData) {
  const user = await requireUser();
  await ensureSettings(user.id);
  const tplId = str(form, "followupTemplateId");
  if (tplId) {
    const [t] = await db.select().from(templates).where(and(eq(templates.id, tplId), eq(templates.userId, user.id))).limit(1);
    if (!t) back("/app/automation", "error", "Template nahi mila");
  }
  const enabled = form.get("followupEnabled") === "on";
  if (enabled && !tplId) back("/app/automation", "error", "Follow-up ke liye approved template chunein");
  await db.update(botSettings).set({
    followupEnabled: enabled,
    followupHours: Math.min(720, Math.max(1, Number(str(form, "followupHours")) || 24)),
    followupTemplateId: tplId || null,
    updatedAt: new Date(),
  }).where(eq(botSettings.userId, user.id));
  back("/app/automation", "ok", "Follow-up settings save ho gayi");
}

export async function regenerateLeadKey() {
  const user = await requireUser();
  await ensureSettings(user.id);
  await db.update(botSettings).set({ leadKey: randomBytes(18).toString("base64url"), updatedAt: new Date() })
    .where(eq(botSettings.userId, user.id));
  back("/app/automation", "ok", "Naya lead webhook URL ban gaya. Purana URL ab kaam nahi karega.");
}
