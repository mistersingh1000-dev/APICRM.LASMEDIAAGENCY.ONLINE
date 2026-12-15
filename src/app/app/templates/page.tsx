import { eq, desc } from "drizzle-orm";
import { db, templates } from "@/db";
import { requireUser } from "@/lib/auth";
import { Card, Button, Flash, PageHeader, Table, Badge, LinkButton, statusTone } from "@/components/ui";
import { syncTemplates } from "../actions";

export default async function TemplatesPage(props: PageProps<"/app/templates">) {
  const sp = await props.searchParams;
  const user = await requireUser();
  const rows = await db.select().from(templates).where(eq(templates.userId, user.id)).orderBy(desc(templates.updatedAt));
  return (
    <>
      <PageHeader
        title="Message Templates"
        desc="Campaign sirf Meta se APPROVED template se jaata hai"
        actions={
          <div className="flex gap-2">
            <form action={syncTemplates}><Button variant="secondary" type="submit">Sync from Meta</Button></form>
            <LinkButton href="/app/templates/new">New template</LinkButton>
          </div>
        }
      />
      <Flash error={sp.error} ok={sp.ok} />
      <Card>
        <Table head={["Name", "Language", "Category", "Status", "Body"]} empty={rows.length === 0 && <p className="p-6 text-center text-sm text-slate-500">Koi template nahi. &quot;Sync from Meta&quot; dabayein.</p>}>
          {rows.map((t) => (
            <tr key={t.id} className="align-top">
              <td className="px-3 py-2 font-medium">{t.name}</td>
              <td className="px-3 py-2">{t.language}</td>
              <td className="px-3 py-2">{t.category}</td>
              <td className="px-3 py-2"><Badge tone={statusTone(t.status)}>{t.status}</Badge></td>
              <td className="max-w-md px-3 py-2 whitespace-pre-wrap text-slate-600">
                {t.headerFormat && t.headerFormat !== "TEXT" && <Badge tone="blue">{t.headerFormat} header</Badge>} {t.bodyText}
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
