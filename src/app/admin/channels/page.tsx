import { desc, eq, sql } from "drizzle-orm";
import { db, channels, users } from "@/db";
import { PageHeader, Card, Table, Badge, statusTone, fmtDate } from "@/components/ui";

export default async function AdminChannels() {
  const rows = await db
    .select({
      id: channels.id, displayPhone: channels.displayPhone, verifiedName: channels.verifiedName,
      quality: channels.qualityRating, status: channels.status, lastError: channels.lastError,
      phoneNumberId: channels.phoneNumberId, wabaId: channels.wabaId, createdAt: channels.createdAt,
      userName: users.name, email: users.email, userId: users.id,
      msgs: sql<number>`(select count(*)::int from messages m where m.user_id = ${channels.userId} and m.direction = 'out' and m.created_at >= date_trunc('month', now()))`,
      inbound: sql<number>`(select count(*)::int from messages m where m.user_id = ${channels.userId} and m.direction = 'in' and m.created_at >= date_trunc('month', now()))`,
    })
    .from(channels)
    .innerJoin(users, eq(users.id, channels.userId))
    .orderBy(desc(channels.createdAt));
  return (
    <>
      <PageHeader title="WhatsApp numbers" desc={`${rows.length} connected numbers`} />
      <Card>
        <Table head={["Business", "Number", "User", "Quality", "This month", "Status", "Connected"]}
          empty={rows.length === 0 && <p className="p-4 text-sm text-slate-500">Abhi kisi user ne WhatsApp connect nahi kiya.</p>}>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="px-3 py-2"><div className="font-medium">{r.verifiedName ?? "-"}</div><div className="text-xs text-slate-500">WABA {r.wabaId}</div></td>
              <td className="px-3 py-2">{r.displayPhone ?? "-"}<div className="text-xs text-slate-500">ID {r.phoneNumberId}</div></td>
              <td className="px-3 py-2">{r.userName}<div className="text-xs text-slate-500">{r.email}</div></td>
              <td className="px-3 py-2">{r.quality ? <Badge tone={r.quality === "GREEN" ? "green" : r.quality === "RED" ? "red" : "amber"}>{r.quality}</Badge> : "-"}</td>
              <td className="px-3 py-2 text-xs">{r.msgs} sent<br />{r.inbound} received</td>
              <td className="px-3 py-2"><Badge tone={statusTone(r.status)}>{r.status}</Badge>{r.lastError && <div className="max-w-xs text-xs text-red-600">{r.lastError}</div>}</td>
              <td className="px-3 py-2 text-xs">{fmtDate(r.createdAt)}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
