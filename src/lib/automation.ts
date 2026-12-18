import { and, eq, sql } from "drizzle-orm";
import { db, botSettings, channels, templates, contacts, messages } from "@/db";
import { decrypt } from "./crypto";
import { sendMessage } from "./whatsapp";

/**
 * Auto follow-up: if a lead hasn't replied for `followupHours` after our last message,
 * send the chosen approved template once. Runs from the cron route.
 */
export async function runFollowups(maxPerUser = 50) {
  const rows = await db.select().from(botSettings).where(eq(botSettings.followupEnabled, true));
  let sent = 0;
  for (const s of rows) {
    if (!s.followupTemplateId) continue;
    const [chan] = await db.select().from(channels).where(eq(channels.userId, s.userId)).limit(1);
    const [tpl] = await db.select().from(templates).where(eq(templates.id, s.followupTemplateId)).limit(1);
    if (!chan || !tpl || tpl.status !== "APPROVED") continue;
    if (tpl.headerFormat && ["IMAGE", "VIDEO", "DOCUMENT"].includes(tpl.headerFormat)) continue;
    const hours = Math.max(1, s.followupHours);

    const due = await db.select().from(contacts).where(and(
      eq(contacts.userId, s.userId),
      eq(contacts.optedOut, false),
      sql`${contacts.stage} not in ('converted','lost')`,
      sql`${contacts.lastOutboundAt} is not null`,
      sql`${contacts.lastOutboundAt} < now() - make_interval(hours => ${hours})`,
      sql`(${contacts.lastInboundAt} is null or ${contacts.lastInboundAt} < ${contacts.lastOutboundAt})`,
      sql`(${contacts.autoFollowupSentAt} is null or ${contacts.autoFollowupSentAt} < ${contacts.lastOutboundAt})`,
    )).limit(maxPerUser);

    const token = decrypt(chan.accessTokenEnc);
    for (const c of due) {
      const vars = Array.from({ length: tpl.bodyVarCount }, () => c.name || "Customer");
      let body = tpl.bodyText;
      vars.forEach((v, i) => { body = body.replaceAll(`{{${i + 1}}}`, v); });
      const now = new Date();
      try {
        const res = await sendMessage(chan.phoneNumberId, token, {
          to: c.phone,
          type: "template",
          template: {
            name: tpl.name,
            language: { code: tpl.language },
            components: vars.length ? [{ type: "body", parameters: vars.map((v) => ({ type: "text", text: v })) }] : [],
          },
        });
        await db.insert(messages).values({
          userId: s.userId, contactId: c.id, phone: c.phone, direction: "out", status: "sent",
          body: `⏰ ${body}`, wamid: res.messages?.[0]?.id ?? null,
        });
        sent++;
      } catch (e) {
        await db.insert(messages).values({
          userId: s.userId, contactId: c.id, phone: c.phone, direction: "out", status: "failed",
          body: `⏰ ${body}`, error: (e as Error).message.slice(0, 500),
        });
      }
      // Mark either way so a failing number isn't retried every run.
      await db.update(contacts).set({ autoFollowupSentAt: now, lastOutboundAt: now, stage: c.stage === "new" ? "follow_up" : c.stage })
        .where(eq(contacts.id, c.id));
    }
  }
  return sent;
}
