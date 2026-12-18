import { NextResponse, after } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { eq, sql } from "drizzle-orm";
import { db, channels, messages, contacts, templates } from "@/db";
import { decrypt } from "@/lib/crypto";
import { handleInbound } from "@/lib/bot";

// Meta verification handshake
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  if (p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(p.get("hub.challenge") ?? "", { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

const RANK: Record<string, number> = { queued: 0, sending: 1, sent: 2, delivered: 3, read: 4, failed: 5 };

type Change = {
  field: string;
  value: {
    metadata?: { phone_number_id: string };
    statuses?: Array<{ id: string; status: string; errors?: Array<{ title?: string; message?: string; error_data?: { details?: string } }> }>;
    messages?: Array<{ from: string; id: string; type: string; text?: { body: string }; button?: { text: string }; interactive?: { button_reply?: { title: string }; list_reply?: { title: string } } }>;
    contacts?: Array<{ wa_id: string; profile?: { name?: string } }>;
    message_template_id?: number;
    event?: string;
  };
};

function validSignature(raw: string, header: string | null, secret: string) {
  if (!header?.startsWith("sha256=")) return false;
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(header.slice(7));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const raw = await req.text();
  let body: { entry?: Array<{ changes?: Change[] }> };
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const sig = req.headers.get("x-hub-signature-256");

  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const v = change.value;

      if (change.field === "message_template_status_update" && v.message_template_id && v.event) {
        await db.update(templates).set({ status: v.event, updatedAt: new Date() }).where(eq(templates.metaId, String(v.message_template_id)));
        continue;
      }
      if (change.field !== "messages" || !v.metadata) continue;

      const [chan] = await db.select().from(channels).where(eq(channels.phoneNumberId, v.metadata.phone_number_id)).limit(1);
      if (!chan) continue;
      // If the customer saved their app secret, only trust correctly signed payloads.
      if (chan.appSecretEnc && !validSignature(raw, sig, decrypt(chan.appSecretEnc))) continue;

      for (const s of v.statuses ?? []) {
        if (!(s.status in RANK)) continue;
        const err = s.errors?.[0];
        await db.execute(sql`
          update messages set status = ${s.status}, updated_at = now(),
            error = coalesce(${err ? (err.error_data?.details || err.message || err.title || "failed") : null}, error)
          where wamid = ${s.id} and user_id = ${chan.userId}
            and (case status when 'queued' then 0 when 'sending' then 1 when 'sent' then 2
                 when 'delivered' then 3 when 'read' then 4 else 5 end) < ${RANK[s.status]}`);
      }

      for (const m of v.messages ?? []) {
        const text =
          m.text?.body ?? m.button?.text ?? m.interactive?.button_reply?.title ?? m.interactive?.list_reply?.title ?? `[${m.type}]`;
        const name = v.contacts?.find((c) => c.wa_id === m.from)?.profile?.name ?? "";
        const optOut = /^\s*(stop|unsubscribe)\s*$/i.test(text);
        const now = new Date();
        const [up] = await db
          .insert(contacts)
          .values({ userId: chan.userId, phone: m.from, name, optedOut: optOut, source: "whatsapp", lastInboundAt: now })
          .onConflictDoUpdate({
            target: [contacts.userId, contacts.phone],
            set: {
              name: sql`case when contacts.name = '' then excluded.name else contacts.name end`,
              lastInboundAt: now,
              ...(optOut ? { optedOut: true } : {}),
            },
          })
          .returning({ id: contacts.id, isNew: sql<boolean>`(xmax = 0)` });
        const inserted = await db
          .insert(messages)
          .values({ userId: chan.userId, contactId: up?.id ?? null, phone: m.from, direction: "in", status: "received", wamid: m.id, body: text })
          .onConflictDoNothing()
          .returning({ id: messages.id });
        // Only new deliveries (Meta retries webhooks) trigger the chatbot / AI.
        if (inserted.length && !optOut) {
          const isNew = !!up?.isNew;
          after(() => handleInbound(chan, m.from, text, isNew).catch((e) => console.error("bot failed", e)));
        }
      }
    }
  }
  return NextResponse.json({ ok: true });
}
