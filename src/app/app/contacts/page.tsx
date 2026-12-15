import Link from "next/link";
import { and, eq, sql, desc, ilike, or } from "drizzle-orm";
import { db, contacts } from "@/db";
import { requireUser } from "@/lib/auth";
import { Card, Input, Button, Flash, PageHeader, Table, Badge, fmtDate } from "@/components/ui";
import { addContact, importContacts, deleteContacts } from "../actions";

const PAGE = 50;

export default async function ContactsPage(props: PageProps<"/app/contacts">) {
  const sp = await props.searchParams;
  const user = await requireUser();
  const q = String(sp.q ?? "").trim();
  const tag = String(sp.tag ?? "").trim().toLowerCase();
  const page = Math.max(1, Number(sp.page ?? 1) || 1);

  const where = and(
    eq(contacts.userId, user.id),
    q ? or(ilike(contacts.name, `%${q}%`), ilike(contacts.phone, `%${q.replace(/\D/g, "") || q}%`)) : undefined,
    tag ? sql`${tag} = any(${contacts.tags})` : undefined,
  );
  const [rows, [{ total }], tags] = await Promise.all([
    db.select().from(contacts).where(where).orderBy(desc(contacts.createdAt)).limit(PAGE).offset((page - 1) * PAGE),
    db.select({ total: sql<number>`count(*)::int` }).from(contacts).where(where),
    db.execute<{ tag: string; n: number }>(sql`
      select unnest(tags) as tag, count(*)::int as n from contacts where user_id = ${user.id} group by 1 order by 2 desc limit 50`),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const qs = (p: number) => `?${new URLSearchParams({ ...(q && { q }), ...(tag && { tag }), page: String(p) })}`;

  return (
    <>
      <PageHeader title="Contacts" desc={`${total} contacts`} />
      <Flash error={sp.error} ok={sp.ok} />
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card title="CSV import">
          <form action={importContacts} className="space-y-3">
            <input type="file" name="file" accept=".csv,text/csv" required className="block w-full text-sm" />
            <Input name="tags" label="Sab par tag lagayein (optional)" placeholder="diwali-offer" />
            <p className="text-xs text-slate-500">
              Columns: <code>phone</code> (zaroori), <code>name</code>, <code>tags</code> (; se alag). 10 digit number par +91 apne aap lagega.{" "}
              <a className="text-emerald-700" href="data:text/csv;charset=utf-8,name,phone,tags%0ARahul,9876543210,vip;ludhiana" download="sample-contacts.csv">Sample CSV</a>
            </p>
            <Button type="submit">Import</Button>
          </form>
        </Card>
        <Card title="Ek contact add karein">
          <form action={addContact} className="space-y-3">
            <Input name="name" label="Name" />
            <Input name="phone" label="Mobile" required placeholder="98765 43210" />
            <Input name="tags" label="Tags" placeholder="vip, ludhiana" />
            <Button type="submit">Save</Button>
          </form>
        </Card>
      </div>

      <Card>
        <form className="mb-4 flex flex-wrap gap-2">
          <input name="q" defaultValue={q} placeholder="Naam ya number search" className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <select name="tag" defaultValue={tag} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
            <option value="">Sab tags</option>
            {tags.rows.map((t) => <option key={t.tag} value={t.tag}>{t.tag} ({t.n})</option>)}
          </select>
          <Button variant="secondary" type="submit">Filter</Button>
        </form>
        <form action={deleteContacts}>
          <Table head={["", "Name", "Phone", "Tags", "Added"]} empty={rows.length === 0 && <p className="p-6 text-center text-sm text-slate-500">Koi contact nahi</p>}>
            {rows.map((c) => (
              <tr key={c.id}>
                <td className="px-3 py-2"><input type="checkbox" name="id" value={c.id} /></td>
                <td className="px-3 py-2">{c.name || "-"} {c.optedOut && <Badge tone="red">opted out</Badge>}</td>
                <td className="px-3 py-2 font-mono">+{c.phone}</td>
                <td className="px-3 py-2">{c.tags.map((t) => <span key={t} className="mr-1"><Badge>{t}</Badge></span>)}</td>
                <td className="px-3 py-2 text-slate-500">{fmtDate(c.createdAt)}</td>
              </tr>
            ))}
          </Table>
          <div className="mt-4 flex items-center justify-between text-sm">
            <Button variant="danger" type="submit">Delete selected</Button>
            <div className="flex gap-3">
              {page > 1 && <Link href={qs(page - 1)}>← Prev</Link>}
              <span className="text-slate-500">Page {page}/{pages}</span>
              {page < pages && <Link href={qs(page + 1)}>Next →</Link>}
            </div>
          </div>
        </form>
      </Card>
    </>
  );
}
