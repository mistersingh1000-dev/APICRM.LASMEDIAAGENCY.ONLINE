import { sql, eq, and, inArray } from "drizzle-orm";
import { db, messages, campaigns, channels, templates, contacts } from "@/db";
import { decrypt } from "./crypto";
import { sendMessage } from "./whatsapp";

type Claimed = { id: string; campaign_id: string; contact_id: string | null; phone: string };

/** Fill {{name}} / {{phone}} tokens in a campaign variable with contact data. */
export function fillVar(template: string, contact: { name: string; phone: string }) {
  return template
    .replace(/\{\{\s*name\s*\}\}/gi, contact.name || "Customer")
    .replace(/\{\{\s*phone\s*\}\}/gi, contact.phone);
}

/** Claim and send up to `limit` queued campaign messages. Returns how many were processed. */
export async function processBatch(limit = 50): Promise<number> {
  // Release rows stuck in "sending" (e.g. a crashed function) after 10 minutes.
  await db.execute(sql`
    update messages set status = 'queued', updated_at = now()
    where status = 'sending' and updated_at < now() - interval '10 minutes'`);

  const claimed = (
    await db.execute<Claimed>(sql`
      update messages set status = 'sending', updated_at = now()
      where id in (
        select m.id from messages m
        join campaigns c on c.id = m.campaign_id
        where m.status = 'queued' and c.status = 'sending' and c.scheduled_at <= now()
        order by m.created_at
        limit ${limit}
        for update of m skip locked
      )
      returning id, campaign_id, contact_id, phone`)
  ).rows;

  if (claimed.length === 0) {
    await startDueCampaigns();
    return 0;
  }

  const campaignIds = [...new Set(claimed.map((c) => c.campaign_id))];
  const camps = await db.select().from(campaigns).where(inArray(campaigns.id, campaignIds));
  const tplIds = [...new Set(camps.map((c) => c.templateId))];
  const tpls = await db.select().from(templates).where(inArray(templates.id, tplIds));
  const userIds = [...new Set(camps.map((c) => c.userId))];
  const chans = await db.select().from(channels).where(inArray(channels.userId, userIds));
  const contactIds = claimed.map((c) => c.contact_id).filter((x): x is string => !!x);
  const cons = contactIds.length
    ? await db.select().from(contacts).where(inArray(contacts.id, contactIds))
    : [];

  const campMap = new Map(camps.map((c) => [c.id, c]));
  const tplMap = new Map(tpls.map((t) => [t.id, t]));
  const chanMap = new Map(chans.map((c) => [c.userId, c]));
  const conMap = new Map(cons.map((c) => [c.id, c]));
  const tokenCache = new Map<string, string>();

  const work = claimed.map(async (row) => {
    const camp = campMap.get(row.campaign_id)!;
    const tpl = tplMap.get(camp.templateId);
    const chan = chanMap.get(camp.userId);
    const contact = (row.contact_id && conMap.get(row.contact_id)) || { name: "", phone: row.phone };
    try {
      if (!tpl) throw new Error("Template not found");
      if (!chan) throw new Error("WhatsApp is not connected");
      let token = tokenCache.get(chan.id);
      if (!token) {
        token = decrypt(chan.accessTokenEnc);
        tokenCache.set(chan.id, token);
      }
      const components: unknown[] = [];
      if (tpl.headerFormat && ["IMAGE", "VIDEO", "DOCUMENT"].includes(tpl.headerFormat)) {
        if (!camp.headerMediaUrl) throw new Error("Header media URL missing");
        const kind = tpl.headerFormat.toLowerCase();
        components.push({ type: "header", parameters: [{ type: kind, [kind]: { link: camp.headerMediaUrl } }] });
      }
      const vars = (camp.variables ?? []).slice(0, tpl.bodyVarCount);
      if (vars.length) {
        components.push({
          type: "body",
          parameters: vars.map((v) => ({ type: "text", text: fillVar(v, contact) || "-" })),
        });
      }
      let body = tpl.bodyText;
      vars.forEach((v, i) => {
        body = body.replaceAll(`{{${i + 1}}}`, fillVar(v, contact));
      });
      const res = await sendMessage(chan.phoneNumberId, token, {
        to: row.phone,
        type: "template",
        template: { name: tpl.name, language: { code: tpl.language }, components },
      });
      await db
        .update(messages)
        .set({ status: "sent", wamid: res.messages?.[0]?.id ?? null, body, updatedAt: new Date() })
        .where(eq(messages.id, row.id));
    } catch (e) {
      await db
        .update(messages)
        .set({ status: "failed", error: (e as Error).message.slice(0, 500), updatedAt: new Date() })
        .where(eq(messages.id, row.id));
    }
  });
  await Promise.all(work);

  // Mark campaigns finished when nothing is left to send.
  for (const cid of campaignIds) {
    const [{ left }] = (
      await db.execute<{ left: number }>(sql`
        select count(*)::int as left from messages
        where campaign_id = ${cid} and status in ('queued','sending')`)
    ).rows;
    if (left === 0) {
      await db.update(campaigns).set({ status: "done" }).where(and(eq(campaigns.id, cid), eq(campaigns.status, "sending")));
    }
  }
  return claimed.length;
}

/** Move scheduled campaigns whose time has come into "sending". */
export async function startDueCampaigns() {
  await db.execute(sql`
    update campaigns set status = 'sending'
    where status = 'scheduled' and scheduled_at <= now()`);
}

/** Keep sending until the queue is empty or the time budget runs out. */
export async function drainQueue(budgetMs = 240_000) {
  const started = Date.now();
  await startDueCampaigns();
  let total = 0;
  while (Date.now() - started < budgetMs) {
    const n = await processBatch(50);
    total += n;
    if (n === 0) break;
  }
  return total;
}
