import { asc } from "drizzle-orm";
import { db, plans, type Plan } from "@/db";
import { Card, PageHeader, Input, Textarea, Button, Flash, Badge, inr } from "@/components/ui";
import { savePlan } from "../actions";

function PlanForm({ p }: { p?: Plan }) {
  return (
    <form action={savePlan} className="grid gap-3 sm:grid-cols-2">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Input name="name" label="Name" defaultValue={p?.name} required />
      <Input name="sortOrder" label="Order" type="number" defaultValue={p?.sortOrder ?? 0} />
      <Input name="priceMonthly" label="Monthly price (₹)" type="number" defaultValue={p?.priceMonthly ?? 499} required />
      <Input name="priceYearly" label="Yearly price (₹)" type="number" defaultValue={p?.priceYearly ?? 4999} required />
      <Input name="contactLimit" label="Contacts limit" type="number" defaultValue={p?.contactLimit ?? 5000} required />
      <Input name="monthlyMessageLimit" label="Messages / month" type="number" defaultValue={p?.monthlyMessageLimit ?? 10000} required />
      <div className="sm:col-span-2"><Input name="description" label="Short description" defaultValue={p?.description} /></div>
      <div className="sm:col-span-2"><Textarea name="features" label="Extra features (ek line = ek feature)" rows={3} defaultValue={p?.features} /></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={p?.active ?? true} /> Active (website par dikhe)</label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="popular" defaultChecked={p?.popular ?? false} /> Popular badge</label>
      <div className="sm:col-span-2"><Button type="submit">{p ? "Update plan" : "Create plan"}</Button></div>
    </form>
  );
}

export default async function AdminPlans(props: PageProps<"/admin/plans">) {
  const sp = await props.searchParams;
  const list = await db.select().from(plans).orderBy(asc(plans.sortOrder), asc(plans.priceMonthly));
  return (
    <>
      <PageHeader title="Plans" desc="Website aur billing page par yahi plans dikhte hain" />
      <Flash error={sp.error} ok={sp.ok} />
      <div className="space-y-6">
        {list.map((p) => (
          <Card key={p.id} title={<>{p.name} · {inr(p.priceMonthly)}/mo {!p.active && <Badge tone="red">hidden</Badge>}</>}>
            <PlanForm p={p} />
          </Card>
        ))}
        <Card title="Naya plan"><PlanForm /></Card>
      </div>
    </>
  );
}
