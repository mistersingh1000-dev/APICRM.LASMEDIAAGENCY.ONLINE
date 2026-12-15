import Link from "next/link";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { requireUser } from "@/lib/auth";
import { Card, PageHeader, Table, Badge, LinkButton, Flash, statusTone, fmtDate } from "@/components/ui";

export default async function CampaignsPage(props: PageProps<"/app/campaigns">) {
  const sp = await props.searchParams;
  const user = await requireUser();
  const rows = (
    await db.execute<{ id: string; name: string; status: string; scheduled_at: string; template: string; total: number; sent: number; read: number; failed: number }>(sql`
      select c.id, c.name, c.status, c.scheduled_at, t.name as template,
        count(m.id)::int as total,
        count(m.id) filter (where m.status in ('sent','delivered','read'))::int as sent,
        count(m.id) filter (where m.status = 'read')::int as read,
        count(m.id) filter (where m.status = 'failed')::int as failed
      from campaigns c join templates t on t.id = c.template_id
      left join messages m on m.campaign_id = c.id
      where c.user_id = ${user.id}
      group by c.id, t.name order by c.created_at desc limit 200`)
  ).rows;
  return (
    <>
      <PageHeader title="Campaigns" actions={<LinkButton href="/app/campaigns/new">New campaign</LinkButton>} />
      <Flash error={sp.error} ok={sp.ok} />
      <Card>
        <Table head={["Name", "Template", "Status", "Audience", "Sent", "Read", "Failed", "Time"]} empty={rows.length === 0 && <p className="p-6 text-center text-sm text-slate-500">Abhi koi campaign nahi</p>}>
          {rows.map((c) => (
            <tr key={c.id}>
              <td className="px-3 py-2 font-medium"><Link className="text-emerald-700" href={`/app/campaigns/${c.id}`}>{c.name}</Link></td>
              <td className="px-3 py-2">{c.template}</td>
              <td className="px-3 py-2"><Badge tone={statusTone(c.status)}>{c.status}</Badge></td>
              <td className="px-3 py-2">{c.total}</td>
              <td className="px-3 py-2">{c.sent}</td>
              <td className="px-3 py-2">{c.read}</td>
              <td className="px-3 py-2">{c.failed}</td>
              <td className="px-3 py-2 text-slate-500">{fmtDate(c.scheduled_at)}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
