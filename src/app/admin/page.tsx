import { sql } from "drizzle-orm";
import { db } from "@/db";
import { Stat, PageHeader, Card, inr } from "@/components/ui";
import { razorpayConfigured } from "@/lib/razorpay";

export default async function AdminHome() {
  const [s] = (
    await db.execute<Record<string, number>>(sql`
      select
        (select count(*)::int from users) as users,
        (select count(*)::int from users where plan_expires_at > now()) as paying,
        (select count(*)::int from channels) as channels,
        (select coalesce(sum(amount),0)::int from payments where status = 'paid') as revenue,
        (select coalesce(sum(amount),0)::int from payments where status = 'paid' and created_at >= date_trunc('month', now())) as revenue_month,
        (select count(*)::int from messages where direction = 'out' and created_at >= date_trunc('month', now())) as msgs_month,
        (select count(*)::int from messages where status in ('queued','sending')) as queue`)
  ).rows;
  const env = [
    ["DATABASE_URL", !!process.env.DATABASE_URL],
    ["SESSION_SECRET", !!process.env.SESSION_SECRET],
    ["ENCRYPTION_KEY", !!process.env.ENCRYPTION_KEY],
    ["WHATSAPP_VERIFY_TOKEN", !!process.env.WHATSAPP_VERIFY_TOKEN],
    ["CRON_SECRET", !!process.env.CRON_SECRET],
    ["Razorpay keys", razorpayConfigured()],
  ] as const;
  return (
    <>
      <PageHeader title="Admin overview" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Total users" value={s.users} sub={`${s.paying} active plans`} />
        <Stat label="WhatsApp connected" value={s.channels} />
        <Stat label="Revenue (this month)" value={inr(s.revenue_month)} sub={`All time ${inr(s.revenue)}`} />
        <Stat label="Messages (this month)" value={s.msgs_month.toLocaleString("en-IN")} sub={`${s.queue} in queue`} />
      </div>
      <Card title="System settings check" className="mt-6">
        <ul className="grid gap-1 text-sm sm:grid-cols-2">
          {env.map(([k, ok]) => <li key={k}>{ok ? "✅" : "❌"} {k}</li>)}
        </ul>
      </Card>
    </>
  );
}
