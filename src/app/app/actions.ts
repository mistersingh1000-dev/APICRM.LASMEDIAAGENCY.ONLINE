"use server";

import Papa from "papaparse";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { and, eq, sql, inArray } from "drizzle-orm";
import { db, channels, contacts, templates, campaigns, messages } from "@/db";
import { requireUser, getActivePlan } from "@/lib/auth";
import { encrypt, decrypt } from "@/lib/crypto";
import { normalizePhone } from "@/lib/phone";
import { getUsage } from "@/lib/usage";
import {
  getPhoneNumber, listTemplates, createTemplate as metaCreateTemplate, countVars, templateParts, sendMessage,
} from "@/lib/whatsapp";
import { drainQueue } from "@/lib/sender";

const back = (path: string, key: "ok" | "error", msg: string): never =>
  redirect(`${path}?${key}=${encodeURIComponent(msg)}`);

async function myChannel(userId: string) {
  const [chan] = await db.select().from(channels).where(eq(channels.userId, userId)).limit(1);
  return chan ?? null;
}

/* ---------------- WhatsApp connection ---------------- */

export async function connectWhatsApp(form: FormData) {
  const user = await requireUser();
  const phoneNumberId = String(form.get("phoneNumberId") ?? "").trim();
  const wabaId = String(form.get("wabaId") ?? "").trim();
  const tokenInput = String(form.get("accessToken") ?? "").trim();
  const appSecret = String(form.get("appSecret") ?? "").trim();
  const existing = await myChannel(user.id);

  if (!/^\d+$/.test(phoneNumberId) || !/^\d+$/.test(wabaId)) {
    back("/app/whatsapp", "error", "Phone Number ID aur WABA ID sirf numbers hote hain");
  }
  const token = tokenInput || (existing ? decrypt(existing.accessTokenEnc) : "");
  if (!token) back("/app/whatsapp", "error", "Access token daalna zaroori hai");

  let info;
  try {
    info = await getPhoneNumber(phoneNumberId, token);
  } catch (e) {
    back("/app/whatsapp", "error", `Meta se connect nahi hua: ${(e as Error).message}`);
  }

  const [taken] = await db
    .select({ userId: channels.userId })
    .from(channels)
    .where(eq(channels.phoneNumberId, phoneNumberId))
    .limit(1);
  if (taken && taken.userId !== user.id) back("/app/whatsapp", "error", "Ye number kisi aur account se juda hai");

  const values = {
    userId: user.id,
    phoneNumberId,
    wabaId,
    displayPhone: info!.display_phone_number ?? null,
    verifiedName: info!.verified_name ?? null,
    qualityRating: info!.quality_rating ?? null,
    accessTokenEnc: encrypt(token),
    appSecretEnc: appSecret ? encrypt(appSecret) : (existing?.appSecretEnc ?? null),
    status: "connected" as const,
    lastError: null,
  };
  if (existing) await db.update(channels).set(values).where(eq(channels.id, existing.id));
  else await db.insert(channels).values(values);

  // Pull templates straight away so the user can start a campaign.
  try {
    await doSyncTemplates(user.id);
  } catch {
    /* template sync errors are shown on the templates page */
  }
  back("/app/whatsapp", "ok", `Connected: ${info!.verified_name ?? ""} ${info!.display_phone_number ?? ""}`);
}

export async function disconnectWhatsApp() {
  const user = await requireUser();
  await db.delete(channels).where(eq(channels.userId, user.id));
  back("/app/whatsapp", "ok", "WhatsApp disconnect ho gaya");
}

export async function sendTestMessage(form: FormData) {
  const user = await requireUser();
  const chan = await myChannel(user.id);
  if (!chan) back("/app/whatsapp", "error", "Pehle WhatsApp connect karein");
  const to = normalizePhone(String(form.get("to") ?? ""));
  if (!to) back("/app/whatsapp", "error", "Mobile number sahi nahi hai");
  try {
    await sendMessage(chan!.phoneNumberId, decrypt(chan!.accessTokenEnc), {
      to,
      type: "template",
      template: { name: "hello_world", language: { code: "en_US" } },
    });
  } catch (e) {
    back("/app/whatsapp", "error", `Test fail: ${(e as Error).message}`);
  }
  back("/app/whatsapp", "ok", `Test message ${to} par bhej diya (hello_world template)`);
}

/* ---------------- Contacts ---------------- */

function parseTags(raw: string) {
  return raw
    .split(/[;,|]/)
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 10);
}

async function contactRoom(userId: string, adding: number) {
  const user = await requireUser();
  const plan = await getActivePlan(user);
  if (!plan) return { ok: false as const, msg: "Contacts add karne ke liye active plan chahiye" };
  const usage = await getUsage(userId);
  if (usage.contacts + adding > plan.contactLimit) {
    return { ok: false as const, msg: `Plan limit: ${plan.contactLimit} contacts. Abhi ${usage.contacts} hain.` };
  }
  return { ok: true as const };
}

export async function addContact(form: FormData) {
  const user = await requireUser();
  const phone = normalizePhone(String(form.get("phone") ?? ""));
  if (!phone) back("/app/contacts", "error", "Mobile number sahi nahi hai");
  const room = await contactRoom(user.id, 1);
  if (!room.ok) back("/app/contacts", "error", room.msg);
  await db
    .insert(contacts)
    .values({
      userId: user.id,
      phone: phone!,
      name: String(form.get("name") ?? "").trim(),
      tags: parseTags(String(form.get("tags") ?? "")),
    })
    .onConflictDoUpdate({
      target: [contacts.userId, contacts.phone],
      set: { name: sql`excluded.name`, tags: sql`excluded.tags` },
    });
  back("/app/contacts", "ok", "Contact save ho gaya");
}

export async function importContacts(form: FormData) {
  const user = await requireUser();
  const file = form.get("file") as File | null;
  const extraTags = parseTags(String(form.get("tags") ?? ""));
  if (!file || file.size === 0) back("/app/contacts", "error", "CSV file chunein");
  if (file!.size > 5 * 1024 * 1024) back("/app/contacts", "error", "File 5 MB se chhoti honi chahiye");

  const text = await file!.text();
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  });
  const rows = new Map<string, { name: string; tags: string[] }>();
  let invalid = 0;
  for (const r of parsed.data) {
    const phone = normalizePhone(r.phone ?? r.mobile ?? r.number ?? r.whatsapp ?? "");
    if (!phone) {
      invalid++;
      continue;
    }
    rows.set(phone, { name: (r.name ?? "").trim(), tags: [...new Set([...parseTags(r.tags ?? ""), ...extraTags])] });
  }
  if (rows.size === 0) back("/app/contacts", "error", "CSV mein koi sahi number nahi mila. Column ka naam 'phone' rakhein.");

  const room = await contactRoom(user.id, rows.size);
  if (!room.ok) back("/app/contacts", "error", room.msg);

  const list = [...rows.entries()].map(([phone, v]) => ({ userId: user.id, phone, name: v.name, tags: v.tags }));
  for (let i = 0; i < list.length; i += 1000) {
    await db
      .insert(contacts)
      .values(list.slice(i, i + 1000))
      .onConflictDoUpdate({
        target: [contacts.userId, contacts.phone],
        set: { name: sql`case when excluded.name = '' then contacts.name else excluded.name end`, tags: sql`excluded.tags` },
      });
  }
  back("/app/contacts", "ok", `${rows.size} contacts import ho gaye${invalid ? `, ${invalid} galat number chhod diye` : ""}`);
}

export async function deleteContacts(form: FormData) {
  const user = await requireUser();
  const ids = form.getAll("id").map(String);
  if (ids.length) await db.delete(contacts).where(and(eq(contacts.userId, user.id), inArray(contacts.id, ids)));
  back("/app/contacts", "ok", `${ids.length} contacts delete ho gaye`);
}

/* ---------------- Templates ---------------- */

async function doSyncTemplates(userId: string) {
  const chan = await myChannel(userId);
  if (!chan) throw new Error("Pehle WhatsApp connect karein");
  const list = await listTemplates(chan.wabaId, decrypt(chan.accessTokenEnc));
  for (const t of list) {
    const parts = templateParts(t.components);
    const values = {
      userId,
      metaId: t.id,
      name: t.name,
      language: t.language,
      category: t.category,
      status: t.status,
      components: t.components,
      bodyText: parts.body,
      bodyVarCount: countVars(parts.body),
      headerFormat: parts.headerFormat,
      updatedAt: new Date(),
    };
    await db
      .insert(templates)
      .values(values)
      .onConflictDoUpdate({ target: [templates.userId, templates.name, templates.language], set: values });
  }
  return list.length;
}

export async function syncTemplates() {
  const user = await requireUser();
  let n = 0;
  try {
    n = await doSyncTemplates(user.id);
  } catch (e) {
    back("/app/templates", "error", (e as Error).message);
  }
  back("/app/templates", "ok", `${n} templates Meta se sync ho gaye`);
}

export async function createTemplate(form: FormData) {
  const user = await requireUser();
  const chan = await myChannel(user.id);
  if (!chan) back("/app/templates/new", "error", "Pehle WhatsApp connect karein");

  const name = String(form.get("name") ?? "").trim().toLowerCase().replace(/[^a-z0-9_]+/g, "_");
  const category = String(form.get("category") ?? "MARKETING");
  const language = String(form.get("language") ?? "en");
  const header = String(form.get("header") ?? "").trim();
  const body = String(form.get("body") ?? "").trim();
  const footer = String(form.get("footer") ?? "").trim();
  const example = String(form.get("example") ?? "").split("|").map((s) => s.trim());
  if (!name || !body) back("/app/templates/new", "error", "Naam aur message body zaroori hai");

  const vars = countVars(body);
  const components: Record<string, unknown>[] = [];
  if (header) components.push({ type: "HEADER", format: "TEXT", text: header });
  const bodyComp: Record<string, unknown> = { type: "BODY", text: body };
  if (vars > 0) {
    const ex = Array.from({ length: vars }, (_, i) => example[i] || `value${i + 1}`);
    bodyComp.example = { body_text: [ex] };
  }
  components.push(bodyComp);
  if (footer) components.push({ type: "FOOTER", text: footer });

  try {
    const res = await metaCreateTemplate(chan!.wabaId, decrypt(chan!.accessTokenEnc), { name, language, category, components });
    await db
      .insert(templates)
      .values({
        userId: user.id, metaId: res.id, name, language, category: res.category ?? category, status: res.status ?? "PENDING",
        components, bodyText: body, bodyVarCount: vars, headerFormat: header ? "TEXT" : null,
      })
      .onConflictDoNothing();
  } catch (e) {
    back("/app/templates/new", "error", (e as Error).message);
  }
  back("/app/templates", "ok", "Template Meta ko approval ke liye bhej diya");
}

/* ---------------- Campaigns ---------------- */

export async function createCampaign(form: FormData) {
  const user = await requireUser();
  const plan = await getActivePlan(user);
  if (!plan) back("/app/billing", "error", "Campaign bhejne ke liye plan lein");
  const chan = await myChannel(user.id);
  if (!chan) back("/app/whatsapp", "error", "Pehle WhatsApp connect karein");

  const name = String(form.get("name") ?? "").trim() || "Campaign";
  const templateId = String(form.get("templateId") ?? "");
  const tag = String(form.get("tag") ?? "").trim().toLowerCase() || null;
  const scheduleRaw = String(form.get("scheduledAt") ?? "").trim();
  const headerMediaUrl = String(form.get("headerMediaUrl") ?? "").trim() || null;

  const [tpl] = await db
    .select()
    .from(templates)
    .where(and(eq(templates.id, templateId), eq(templates.userId, user.id)))
    .limit(1);
  if (!tpl) back("/app/campaigns/new", "error", "Template chunein");
  if (tpl!.status !== "APPROVED") back("/app/campaigns/new", "error", "Sirf APPROVED template se campaign bhej sakte hain");
  if (tpl!.headerFormat && tpl!.headerFormat !== "TEXT" && !headerMediaUrl) {
    back("/app/campaigns/new", "error", `Is template ke liye ${tpl!.headerFormat} ka public URL chahiye`);
  }
  const variables = Array.from({ length: tpl!.bodyVarCount }, (_, i) => String(form.get(`var${i + 1}`) ?? "").trim());
  if (variables.some((v) => !v)) back("/app/campaigns/new", "error", "Saare variables bharein");

  // Scheduled time is entered in IST.
  const scheduledAt = scheduleRaw ? new Date(`${scheduleRaw}:00+05:30`) : new Date();
  if (isNaN(scheduledAt.getTime())) back("/app/campaigns/new", "error", "Schedule time sahi nahi hai");

  const audience = await db
    .select({ id: contacts.id, phone: contacts.phone })
    .from(contacts)
    .where(
      and(
        eq(contacts.userId, user.id),
        eq(contacts.optedOut, false),
        tag ? sql`${tag} = any(${contacts.tags})` : undefined,
      ),
    );
  if (audience.length === 0) back("/app/campaigns/new", "error", "Is audience mein koi contact nahi hai");

  const usage = await getUsage(user.id);
  if (usage.messages + audience.length > plan!.monthlyMessageLimit) {
    back(
      "/app/campaigns/new",
      "error",
      `Monthly limit ${plan!.monthlyMessageLimit} messages hai. Is mahine ${usage.messages} bhej chuke hain.`,
    );
  }

  const future = scheduledAt.getTime() > Date.now() + 60_000;
  const campaignId = await db.transaction(async (tx) => {
    const [camp] = await tx
      .insert(campaigns)
      .values({
        userId: user.id, name, templateId: tpl!.id, audienceTag: tag, variables, headerMediaUrl,
        status: future ? "scheduled" : "sending", scheduledAt,
      })
      .returning({ id: campaigns.id });
    const rows = audience.map((c) => ({
      userId: user.id, campaignId: camp.id, contactId: c.id, phone: c.phone, direction: "out" as const, status: "queued" as const,
    }));
    for (let i = 0; i < rows.length; i += 1000) await tx.insert(messages).values(rows.slice(i, i + 1000));
    return camp.id;
  });

  if (!future) after(() => drainQueue());
  revalidatePath("/app/campaigns");
  redirect(`/app/campaigns/${campaignId}`);
}

export async function cancelCampaign(form: FormData) {
  const user = await requireUser();
  const id = String(form.get("id") ?? "");
  await db
    .update(campaigns)
    .set({ status: "cancelled" })
    .where(and(eq(campaigns.id, id), eq(campaigns.userId, user.id), inArray(campaigns.status, ["scheduled", "sending"])));
  await db
    .update(messages)
    .set({ status: "failed", error: "Cancelled", updatedAt: new Date() })
    .where(and(eq(messages.campaignId, id), eq(messages.status, "queued")));
  back(`/app/campaigns/${id}`, "ok", "Campaign cancel ho gaya");
}

export async function resumeSending(form: FormData) {
  await requireUser();
  const id = String(form.get("id") ?? "");
  after(() => drainQueue());
  back(`/app/campaigns/${id}`, "ok", "Sending chalu hai, page refresh karte rahein");
}

/* ---------------- Inbox reply ---------------- */

export async function replyMessage(form: FormData) {
  const user = await requireUser();
  const chan = await myChannel(user.id);
  const phone = normalizePhone(String(form.get("phone") ?? ""));
  const text = String(form.get("text") ?? "").trim();
  const path = `/app/inbox?phone=${phone ?? ""}`;
  if (!chan || !phone || !text) redirect(path);
  try {
    const res = await sendMessage(chan!.phoneNumberId, decrypt(chan!.accessTokenEnc), {
      to: phone,
      type: "text",
      text: { body: text },
    });
    await db.insert(messages).values({
      userId: user.id, phone: phone!, direction: "out", status: "sent", body: text, wamid: res.messages?.[0]?.id ?? null,
    });
    // A human replied: pause the bot/AI for this chat for 60 minutes.
    await db.update(contacts)
      .set({ lastOutboundAt: new Date(), botPausedUntil: new Date(Date.now() + 60 * 60 * 1000) })
      .where(and(eq(contacts.userId, user.id), eq(contacts.phone, phone!)));
  } catch (e) {
    redirect(`${path}&error=${encodeURIComponent((e as Error).message)}`);
  }
  redirect(path);
}
