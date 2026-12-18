import { sql } from "drizzle-orm";
import { db } from "@/db";
import { Stat, PageHeader, Card, inr } from "@/components/ui";
import { razorpayConfigured } from "@/lib/razorpay";
import { aiConfigured, AI_MODEL } from "@/lib/ai";
import { APP_URL } from "@/lib/config";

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
        (select count(*)::int from messages where status in ('queued','sending')) as queue,
        (select count(*)::int from contacts) as leads,
        (select count(*)::int from contacts where stage = 'converted') as converted,
        (select count(*)::int from messages where direction = 'in' and created_at >= date_trunc('month', now())) as inbound_month,
        (select count(*)::int from messages where direction = 'out' and body like '🤖%' and created_at >= date_trunc('month', now())) as bot_month,
        (select count(*)::int from bot_settings where ai_enabled) as ai_users,
        (select count(*)::int from bot_rules) as rules`)
  ).rows;
  const env = [
    ["DATABASE_URL", !!process.env.DATABASE_URL],
    ["SESSION_SECRET", !!process.env.SESSION_SECRET],
    ["ENCRYPTION_KEY", !!process.env.ENCRYPTION_KEY],
    ["WHATSAPP_VERIFY_TOKEN", !!process.env.WHATSAPP_VERIFY_TOKEN],
    ["CRON_SECRET", !!process.env.CRON_SECRET],
    ["Razorpay keys", razorpayConfigured()],
    ["ANTHROPIC_API_KEY (AI auto-reply)", aiConfigured()],
    ["NEXT_PUBLIC_APP_URL", !!process.env.NEXT_PUBLIC_APP_URL],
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
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Leads (all users)" value={s.leads.toLocaleString("en-IN")} sub={`${s.converted} converted`} />
        <Stat label="Incoming (this month)" value={s.inbound_month.toLocaleString("en-IN")} />
        <Stat label="Bot / AI replies" value={s.bot_month.toLocaleString("en-IN")} sub="this month" />
        <Stat label="Automation" value={`${s.ai_users} AI`} sub={`${s.rules} chatbot rules`} />
      </div>
      <Card title="Meta webhook (sab users ke liye ek hi)" className="mt-6">
        <div className="space-y-1 text-sm">
          <div>Callback URL: <code className="rounded bg-slate-100 px-1">{APP_URL}/api/webhooks/whatsapp</code></div>
          <div>Verify token: Vercel env <code className="rounded bg-slate-100 px-1">WHATSAPP_VERIFY_TOKEN</code> wala</div>
          <div>Subscribe fields: <code className="rounded bg-slate-100 px-1">messages</code>, <code className="rounded bg-slate-100 px-1">message_template_status_update</code></div>
          <div>AI model: {AI_MODEL}</div>
        </div>
      </Card>
      <Card title="System settings check" className="mt-6">
        <ul className="grid gap-1 text-sm sm:grid-cols-2">
          {env.map(([k, ok]) => <li key={k}>{ok ? "✅" : "❌"} {k}</li>)}
        </ul>
      </Card>
    </>
  );
}
