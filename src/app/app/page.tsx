import Link from "next/link";
import { sql, eq } from "drizzle-orm";
import { db, channels } from "@/db";
import { requireUser, getActivePlan } from "@/lib/auth";
import { getUsage } from "@/lib/usage";
import { Card, Stat, LinkButton, PageHeader, fmtDate } from "@/components/ui";

export default async function Dashboard() {
  const user = await requireUser();
  const [plan, usage, [chan]] = await Promise.all([
    getActivePlan(user),
    getUsage(user.id),
    db.select().from(channels).where(eq(channels.userId, user.id)).limit(1),
  ]);
  const [stats] = (
    await db.execute<{ sent: number; delivered: number; read: number; failed: number; campaigns: number; templates: number }>(sql`
      select
        count(*) filter (where status in ('sent','delivered','read'))::int as sent,
        count(*) filter (where status in ('delivered','read'))::int as delivered,
        count(*) filter (where status = 'read')::int as read,
        count(*) filter (where status = 'failed')::int as failed,
        (select count(*)::int from campaigns where user_id = ${user.id}) as campaigns,
        (select count(*)::int from templates where user_id = ${user.id} and status = 'APPROVED') as templates
      from messages where user_id = ${user.id} and direction = 'out' and created_at > now() - interval '30 days'`)
  ).rows;
  const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "0%");

  const steps = [
    { done: !!plan, label: "Plan activate karein", href: "/app/billing" },
    { done: !!chan, label: "WhatsApp API connect karein", href: "/app/whatsapp" },
    { done: stats.templates > 0, label: "Approved template rakhein", href: "/app/templates" },
    { done: usage.contacts > 0, label: "Contacts import karein", href: "/app/contacts" },
    { done: stats.campaigns > 0, label: "Pehla campaign bhejein", href: "/app/campaigns/new" },
  ];

  return (
    <>
      <PageHeader title={`Namaste, ${user.name.split(" ")[0]}`} desc="Pichhle 30 din ka summary" actions={<LinkButton href="/app/campaigns/new">New campaign</LinkButton>} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Messages sent" value={stats.sent} sub={`${stats.failed} failed`} />
        <Stat label="Delivery rate" value={pct(stats.delivered, stats.sent)} />
        <Stat label="Read rate" value={pct(stats.read, stats.sent)} />
        <Stat label="Contacts" value={usage.contacts} sub={plan ? `limit ${plan.contactLimit}` : "no plan"} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Setup checklist">
          <ul className="space-y-2 text-sm">
            {steps.map((s) => (
              <li key={s.label} className="flex items-center justify-between">
                <span className={s.done ? "text-slate-400 line-through" : ""}>{s.done ? "✅" : "⬜"} {s.label}</span>
                {!s.done && <Link href={s.href} className="text-emerald-700">Start →</Link>}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Plan">
          {plan ? (
            <div className="space-y-1 text-sm">
              <div className="text-lg font-semibold">{plan.name}</div>
              <div>Valid till: {fmtDate(user.planExpiresAt)}</div>
              <div>Is mahine messages: {usage.messages} / {plan.monthlyMessageLimit}</div>
              <div>Contacts: {usage.contacts} / {plan.contactLimit}</div>
            </div>
          ) : (
            <div className="text-sm">
              <p className="mb-3 text-slate-600">Abhi koi active plan nahi hai.</p>
              <LinkButton href="/app/billing">Plan chunein</LinkButton>
            </div>
          )}
          <div className="mt-4 border-t border-slate-100 pt-3 text-sm">
            WhatsApp: {chan ? <span className="text-emerald-700">{chan.verifiedName} {chan.displayPhone}</span> : <span className="text-red-600">Not connected</span>}
          </div>
        </Card>
      </div>
    </>
  );
}
