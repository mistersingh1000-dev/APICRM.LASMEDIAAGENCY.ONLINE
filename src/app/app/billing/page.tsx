import { eq, desc, asc } from "drizzle-orm";
import { db, plans, payments } from "@/db";
import { requireUser, getActivePlan } from "@/lib/auth";
import { getUsage } from "@/lib/usage";
import { razorpayConfigured } from "@/lib/razorpay";
import { BRAND } from "@/lib/config";
import { Card, PageHeader, Flash, Table, Badge, statusTone, inr, fmtDate } from "@/components/ui";
import { CheckoutButton } from "./checkout-button";

export default async function BillingPage(props: PageProps<"/app/billing">) {
  const sp = await props.searchParams;
  const user = await requireUser();
  const [current, usage, list, history] = await Promise.all([
    getActivePlan(user),
    getUsage(user.id),
    db.select().from(plans).where(eq(plans.active, true)).orderBy(asc(plans.sortOrder), asc(plans.priceMonthly)),
    db.select().from(payments).where(eq(payments.userId, user.id)).orderBy(desc(payments.createdAt)).limit(20),
  ]);
  const canPay = razorpayConfigured();

  return (
    <>
      <PageHeader title="Plan & Billing" />
      <Flash error={sp.error} ok={sp.ok} />
      <Card title="Current plan" className="mb-6">
        {current ? (
          <div className="text-sm">
            <b>{current.name}</b> · valid till {fmtDate(user.planExpiresAt)} · messages this month {usage.messages}/{current.monthlyMessageLimit} · contacts {usage.contacts}/{current.contactLimit}
          </div>
        ) : (
          <p className="text-sm text-slate-600">Koi active plan nahi hai. Neeche se plan lein.</p>
        )}
      </Card>
      {!canPay && <Flash error="Online payment abhi set nahi hai. Plan ke liye admin se contact karein." />}
      <div className="grid gap-4 md:grid-cols-3">
        {list.map((p) => (
          <Card key={p.id} className={p.popular ? "border-emerald-500 ring-2 ring-emerald-100" : ""}>
            <div className="text-lg font-semibold">{p.name} {p.popular && <Badge tone="green">Popular</Badge>}</div>
            <div className="my-2 text-3xl font-bold">{inr(p.priceMonthly)}<span className="text-sm font-normal text-slate-500">/month</span></div>
            <div className="mb-3 text-xs text-slate-500">ya {inr(p.priceYearly)}/year</div>
            <ul className="mb-4 space-y-1 text-sm">
              <li>✓ {p.contactLimit.toLocaleString("en-IN")} contacts</li>
              <li>✓ {p.monthlyMessageLimit.toLocaleString("en-IN")} messages / month</li>
              {p.features.split("\n").filter(Boolean).map((f) => <li key={f}>✓ {f}</li>)}
            </ul>
            {canPay && (
              <div className="space-y-2">
                <CheckoutButton planId={p.id} period="monthly" label={`Monthly ${inr(p.priceMonthly)}`} brand={BRAND} email={user.email} name={user.name} />
                <CheckoutButton planId={p.id} period="yearly" label={`Yearly ${inr(p.priceYearly)}`} brand={BRAND} email={user.email} name={user.name} />
              </div>
            )}
          </Card>
        ))}
      </div>
      <Card title="Payment history" className="mt-6">
        <Table head={["Date", "Amount", "Period", "Status"]}>
          {history.map((h) => (
            <tr key={h.id}>
              <td className="px-3 py-2">{fmtDate(h.createdAt)}</td>
              <td className="px-3 py-2">{inr(h.amount)}</td>
              <td className="px-3 py-2">{h.period}</td>
              <td className="px-3 py-2"><Badge tone={statusTone(h.status)}>{h.status}</Badge></td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
