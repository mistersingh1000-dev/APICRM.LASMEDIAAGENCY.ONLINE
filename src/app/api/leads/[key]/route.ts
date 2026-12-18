import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db, botSettings, contacts, users, plans } from "@/db";
import { normalizePhone } from "@/lib/phone";
import { getUsage } from "@/lib/usage";

/**
 * Incoming lead webhook. POST JSON or form data: { name, phone, source?, notes?, tags? }.
 * Use from website forms, Zapier / Make / Pabbly (Meta Lead Ads, Google Sheets) etc.
 */
export async function POST(req: Request, ctx: { params: Promise<{ key: string }> }) {
  const { key } = await ctx.params;
  if (!key || key.length < 20) return NextResponse.json({ ok: false, error: "invalid key" }, { status: 404 });
  const [s] = await db.select().from(botSettings).where(eq(botSettings.leadKey, key)).limit(1);
  if (!s) return NextResponse.json({ ok: false, error: "invalid key" }, { status: 404 });

  let data: Record<string, unknown> = {};
  const type = req.headers.get("content-type") ?? "";
  try {
    if (type.includes("application/json")) data = await req.json();
    else data = Object.fromEntries((await req.formData()).entries());
  } catch {
    return NextResponse.json({ ok: false, error: "bad body" }, { status: 400 });
  }
  const get = (...k: string[]) => {
    for (const x of k) if (data[x] != null && String(data[x]).trim()) return String(data[x]).trim();
    return "";
  };
  const phone = normalizePhone(get("phone", "phone_number", "mobile", "whatsapp", "number"));
  if (!phone) return NextResponse.json({ ok: false, error: "phone required" }, { status: 400 });

  const [u] = await db.select().from(users).where(eq(users.id, s.userId)).limit(1);
  if (!u || u.status !== "active") return NextResponse.json({ ok: false, error: "account inactive" }, { status: 403 });
  if (u.role !== "admin") {
    const active = u.planId && u.planExpiresAt && u.planExpiresAt.getTime() > Date.now();
    if (!active) return NextResponse.json({ ok: false, error: "no active plan" }, { status: 402 });
    const [p] = await db.select().from(plans).where(eq(plans.id, u.planId!)).limit(1);
    const usage = await getUsage(u.id);
    if (p && usage.contacts >= p.contactLimit) return NextResponse.json({ ok: false, error: "contact limit reached" }, { status: 402 });
  }

  const tags = get("tags").split(/[;,|]/).map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 10);
  const [row] = await db.insert(contacts).values({
    userId: s.userId,
    phone,
    name: get("name", "full_name", "first_name").slice(0, 200),
    source: (get("source", "utm_source") || "webhook").slice(0, 50).toLowerCase(),
    notes: get("notes", "message", "comment").slice(0, 2000),
    tags,
  }).onConflictDoUpdate({
    target: [contacts.userId, contacts.phone],
    set: {
      name: sql`case when contacts.name = '' then excluded.name else contacts.name end`,
      notes: sql`trim(both E'\n' from contacts.notes || E'\n' || excluded.notes)`,
    },
  }).returning({ id: contacts.id });
  return NextResponse.json({ ok: true, id: row?.id });
}

export function GET() {
  return NextResponse.json({ ok: true, info: "POST name and phone to this URL to add a lead." });
}
