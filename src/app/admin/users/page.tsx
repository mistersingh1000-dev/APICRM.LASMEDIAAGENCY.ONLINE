import { desc, asc, ilike, or, sql } from "drizzle-orm";
import { db, users, plans } from "@/db";
import { Card, PageHeader, Table, Badge, Flash, statusTone, fmtDate } from "@/components/ui";
import { setUserStatus, assignPlan, setRole } from "../actions";
import { isFuture } from "@/lib/phone";

export default async function AdminUsers(props: PageProps<"/admin/users">) {
  const sp = await props.searchParams;
  const q = String(sp.q ?? "").trim();
  const [list, planList] = await Promise.all([
    db
      .select({
        u: users,
        contacts: sql<number>`(select count(*)::int from contacts c where c.user_id = ${users.id})`,
        msgs: sql<number>`(select count(*)::int from messages m where m.user_id = ${users.id} and m.direction = 'out' and m.created_at >= date_trunc('month', now()))`,
        wa: sql<string | null>`(select display_phone from channels ch where ch.user_id = ${users.id})`,
      })
      .from(users)
      .where(q ? or(ilike(users.email, `%${q}%`), ilike(users.name, `%${q}%`)) : undefined)
      .orderBy(desc(users.createdAt))
      .limit(200),
    db.select().from(plans).orderBy(asc(plans.sortOrder)),
  ]);
  const planName = new Map(planList.map((p) => [p.id, p.name]));

  return (
    <>
      <PageHeader title="Users" desc={`${list.length} users`} />
      <Flash error={sp.error} ok={sp.ok} />
      <Card>
        <form className="mb-4"><input name="q" defaultValue={q} placeholder="Email ya naam search" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" /></form>
        <Table head={["User", "WhatsApp", "Plan", "Usage (month)", "Status", "Actions"]}>
          {list.map(({ u, contacts, msgs, wa }) => {
            const active = isFuture(u.planExpiresAt);
            return (
              <tr key={u.id} className="align-top">
                <td className="px-3 py-2">
                  <div className="font-medium">{u.name} {u.role === "admin" && <Badge tone="blue">admin</Badge>}</div>
                  <div className="text-xs text-slate-500">{u.email}{u.phone ? ` · ${u.phone}` : ""}</div>
                  <div className="text-xs text-slate-400">Joined {fmtDate(u.createdAt)}</div>
                </td>
                <td className="px-3 py-2 text-xs">{wa ?? "-"}</td>
                <td className="px-3 py-2 text-xs">
                  {u.planId ? <>{planName.get(u.planId)} <Badge tone={active ? "green" : "red"}>{active ? "active" : "expired"}</Badge><br />till {fmtDate(u.planExpiresAt)}</> : "-"}
                </td>
                <td className="px-3 py-2 text-xs">{msgs} msgs<br />{contacts} contacts</td>
                <td className="px-3 py-2"><Badge tone={statusTone(u.status)}>{u.status}</Badge></td>
                <td className="space-y-2 px-3 py-2">
                  <form action={assignPlan} className="flex gap-1">
                    <input type="hidden" name="id" value={u.id} />
                    <select name="planId" defaultValue={u.planId ?? ""} className="rounded border border-slate-300 px-1 py-1 text-xs">
                      <option value="">No plan</option>
                      {planList.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <input name="days" type="number" defaultValue={30} min={0} className="w-16 rounded border border-slate-300 px-1 py-1 text-xs" />
                    <button className="rounded bg-emerald-600 px-2 text-xs text-white">Give</button>
                  </form>
                  <div className="flex gap-2 text-xs">
                    <form action={setUserStatus}>
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="status" value={u.status === "active" ? "blocked" : "active"} />
                      <button className="text-red-600 hover:underline">{u.status === "active" ? "Block" : "Unblock"}</button>
                    </form>
                    <form action={setRole}>
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="role" value={u.role === "admin" ? "user" : "admin"} />
                      <button className="text-slate-600 hover:underline">{u.role === "admin" ? "Remove admin" : "Make admin"}</button>
                    </form>
                  </div>
                </td>
              </tr>
            );
          })}
        </Table>
      </Card>
    </>
  );
}
