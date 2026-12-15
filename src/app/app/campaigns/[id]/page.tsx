import { notFound } from "next/navigation";
import { and, eq, sql, desc } from "drizzle-orm";
import { db, campaigns, templates, messages } from "@/db";
import { requireUser } from "@/lib/auth";
import { Card, Stat, PageHeader, Table, Badge, Button, Flash, statusTone, fmtDate } from "@/components/ui";
import { cancelCampaign, resumeSending } from "../../actions";

export default async function CampaignPage(props: PageProps<"/app/campaigns/[id]">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const user = await requireUser();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [camp] = await db.select().from(campaigns).where(and(eq(campaigns.id, id), eq(campaigns.userId, user.id))).limit(1);
  if (!camp) notFound();
  const [tpl] = await db.select().from(templates).where(eq(templates.id, camp.templateId));
  const [s] = (
    await db.execute<Record<string, number>>(sql`
      select count(*)::int as total,
        count(*) filter (where status in ('queued','sending'))::int as pending,
        count(*) filter (where status in ('sent','delivered','read'))::int as sent,
        count(*) filter (where status in ('delivered','read'))::int as delivered,
        count(*) filter (where status = 'read')::int as read,
        count(*) filter (where status = 'failed')::int as failed
      from messages where campaign_id = ${id}`)
  ).rows;
  const recent = await db.select().from(messages).where(eq(messages.campaignId, id)).orderBy(desc(messages.updatedAt)).limit(100);
  const live = camp.status === "sending";

  return (
    <>
      {live && <meta httpEquiv="refresh" content="5" />}
      <PageHeader
        title={camp.name}
        desc={`Template: ${tpl?.name} · ${camp.audienceTag ? `Tag: ${camp.audienceTag}` : "Sab contacts"} · ${fmtDate(camp.scheduledAt)}`}
        actions={
          <div className="flex items-center gap-2">
            <Badge tone={statusTone(camp.status)}>{camp.status}</Badge>
            {live && s.pending > 0 && (
              <form action={resumeSending}><input type="hidden" name="id" value={id} /><Button variant="secondary" type="submit">Push sending</Button></form>
            )}
            {(camp.status === "scheduled" || live) && (
              <form action={cancelCampaign}><input type="hidden" name="id" value={id} /><Button variant="danger" type="submit">Cancel</Button></form>
            )}
          </div>
        }
      />
      <Flash error={sp.error} ok={sp.ok} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Stat label="Audience" value={s.total} />
        <Stat label="Pending" value={s.pending} />
        <Stat label="Sent" value={s.sent} />
        <Stat label="Delivered" value={s.delivered} />
        <Stat label="Read" value={s.read} sub={`${s.failed} failed`} />
      </div>
      <Card title="Messages" className="mt-6">
        <Table head={["Phone", "Status", "Error", "Updated"]}>
          {recent.map((m) => (
            <tr key={m.id}>
              <td className="px-3 py-2 font-mono">+{m.phone}</td>
              <td className="px-3 py-2"><Badge tone={statusTone(m.status)}>{m.status}</Badge></td>
              <td className="px-3 py-2 text-xs text-red-600">{m.error}</td>
              <td className="px-3 py-2 text-slate-500">{fmtDate(m.updatedAt)}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
