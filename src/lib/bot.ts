import { and, asc, desc, eq, sql } from "drizzle-orm";
import { db, botRules, botSettings, contacts, messages, users, type Channel, type BotRule } from "@/db";
import { decrypt } from "./crypto";
import { sendMessage } from "./whatsapp";
import { aiReply } from "./ai";
import { BRAND } from "./config";

export const STAGES = ["new", "interested", "follow_up", "converted", "lost"] as const;
export type Stage = (typeof STAGES)[number];
export const STAGE_LABEL: Record<Stage, string> = {
  new: "New",
  interested: "Interested",
  follow_up: "Follow-up",
  converted: "Converted",
  lost: "Lost",
};

/** Words that show buying intent; each hit adds to the lead score. */
const HOT_WORDS = /\b(price|prices|rate|rates|cost|kitna|kitne|kitni|buy|order|book|booking|interested|demo|quote|plan|plans|payment|pay|purchase|chahiye|lena|join)\b/i;

export function matchRule(rules: BotRule[], text: string): BotRule | null {
  const t = text.trim().toLowerCase();
  for (const r of rules) {
    if (!r.active) continue;
    const kws = r.keywords.split(",").map((k) => k.trim().toLowerCase()).filter(Boolean);
    const hit = kws.some((k) => (r.matchType === "exact" ? t === k : t.includes(k)));
    if (hit) return r;
  }
  return null;
}

export async function getSettings(userId: string) {
  const [s] = await db.select().from(botSettings).where(eq(botSettings.userId, userId)).limit(1);
  return s ?? null;
}

/** Send a text, or a text with up to 3 reply buttons, and store it in the inbox. */
export async function sendBotMessage(chan: Channel, phone: string, text: string, buttons: string[] = []) {
  const btns = buttons.map((b) => b.trim()).filter(Boolean).slice(0, 3);
  const payload = btns.length
    ? {
        to: phone,
        type: "interactive",
        interactive: {
          type: "button",
          body: { text: text.slice(0, 1024) },
          action: { buttons: btns.map((b, i) => ({ type: "reply", reply: { id: `b${i + 1}`, title: b.slice(0, 20) } })) },
        },
      }
    : { to: phone, type: "text", text: { body: text.slice(0, 4096) } };
  const body = btns.length ? `${text}\n[${btns.join(" | ")}]` : text;
  try {
    const res = await sendMessage(chan.phoneNumberId, decrypt(chan.accessTokenEnc), payload);
    await db.insert(messages).values({
      userId: chan.userId, phone, direction: "out", status: "sent", body: `🤖 ${body}`, wamid: res.messages?.[0]?.id ?? null,
    });
    await db.update(contacts).set({ lastOutboundAt: new Date() })
      .where(and(eq(contacts.userId, chan.userId), eq(contacts.phone, phone)));
    return true;
  } catch (e) {
    await db.insert(messages).values({
      userId: chan.userId, phone, direction: "out", status: "failed", body: `🤖 ${body}`, error: (e as Error).message.slice(0, 500),
    });
    return false;
  }
}

/**
 * Runs after every inbound WhatsApp message: lead scoring, then welcome message,
 * keyword chatbot rule, or AI reply (first one that applies).
 */
export async function handleInbound(chan: Channel, phone: string, text: string, isNew: boolean) {
  const [contact] = await db.select().from(contacts)
    .where(and(eq(contacts.userId, chan.userId), eq(contacts.phone, phone))).limit(1);
  if (!contact) return;

  // Lead scoring: every inbound message counts; buying words count more.
  const hot = HOT_WORDS.test(text);
  await db.update(contacts).set({
    score: sql`${contacts.score} + ${hot ? 10 : 2}`,
    ...(hot && contact.stage === "new" ? { stage: "interested" as const } : {}),
  }).where(eq(contacts.id, contact.id));

  if (contact.optedOut) return;
  if (contact.botPausedUntil && contact.botPausedUntil.getTime() > Date.now()) return;

  const [owner] = await db.select().from(users).where(eq(users.id, chan.userId)).limit(1);
  if (!owner || owner.status !== "active") return;
  const planOk = owner.role === "admin" || (!!owner.planExpiresAt && owner.planExpiresAt.getTime() > Date.now());
  if (!planOk) return;

  const settings = await getSettings(chan.userId);
  if (settings && !settings.botEnabled) return;

  // 1) Welcome message for a first-time contact.
  if (isNew && settings?.welcomeEnabled && settings.welcomeText.trim()) {
    await sendBotMessage(chan, phone, settings.welcomeText, settings.welcomeButtons ?? []);
    return;
  }

  // 2) Keyword rules.
  const rules = await db.select().from(botRules)
    .where(eq(botRules.userId, chan.userId)).orderBy(asc(botRules.sortOrder), asc(botRules.createdAt));
  const rule = matchRule(rules, text);
  if (rule) {
    await sendBotMessage(chan, phone, rule.reply, rule.buttons ?? []);
    await db.update(botRules).set({ hits: sql`${botRules.hits} + 1` }).where(eq(botRules.id, rule.id));
    const upd: Partial<typeof contacts.$inferInsert> = {};
    if (rule.setStage && (STAGES as readonly string[]).includes(rule.setStage)) upd.stage = rule.setStage as Stage;
    if (rule.addTag && !contact.tags.includes(rule.addTag)) upd.tags = [...contact.tags, rule.addTag];
    if (Object.keys(upd).length) await db.update(contacts).set(upd).where(eq(contacts.id, contact.id));
    return;
  }

  // 3) AI auto-reply.
  if (settings?.aiEnabled) {
    const recent = await db.select({ direction: messages.direction, body: messages.body, status: messages.status })
      .from(messages)
      .where(and(eq(messages.userId, chan.userId), eq(messages.phone, phone)))
      .orderBy(desc(messages.createdAt)).limit(12);
    const history = recent.reverse()
      .filter((m) => m.status !== "failed" && m.body)
      .map((m) => ({ role: m.direction === "in" ? ("customer" as const) : ("business" as const), text: m.body.replace(/^🤖 /, "") }));
    const reply = await aiReply({
      businessName: chan.verifiedName || BRAND,
      businessInfo: settings.businessInfo,
      tone: settings.aiTone,
      handoffText: settings.aiHandoffText,
      history,
    });
    if (reply) await sendBotMessage(chan, phone, reply);
  }
}
