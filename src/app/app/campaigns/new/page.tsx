import { and, eq, sql } from "drizzle-orm";
import { db, templates } from "@/db";
import { requireUser } from "@/lib/auth";
import { Card, Input, Select, Button, Flash, PageHeader } from "@/components/ui";
import { createCampaign } from "../../actions";

export default async function NewCampaignPage(props: PageProps<"/app/campaigns/new">) {
  const sp = await props.searchParams;
  const user = await requireUser();
  const approved = await db
    .select()
    .from(templates)
    .where(and(eq(templates.userId, user.id), eq(templates.status, "APPROVED")))
    .orderBy(templates.name);
  const tags = (
    await db.execute<{ tag: string; n: number }>(sql`
      select unnest(tags) as tag, count(*)::int as n from contacts where user_id = ${user.id} and not opted_out group by 1 order by 1`)
  ).rows;
  const [{ all }] = (
    await db.execute<{ all: number }>(sql`select count(*)::int as all from contacts where user_id = ${user.id} and not opted_out`)
  ).rows;
  const tpl = approved.find((t) => t.id === sp.t);

  return (
    <>
      <PageHeader title="New campaign" />
      <Flash error={sp.error} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          {/* Step 1: choose template (GET reload so variable fields can render without client JS) */}
          <form className="mb-6 flex items-end gap-2">
            <div className="flex-1">
              <Select name="t" label="1. Template chunein" defaultValue={tpl?.id ?? ""}>
                <option value="" disabled>-- approved template --</option>
                {approved.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.language})</option>)}
              </Select>
            </div>
            <Button variant="secondary" type="submit">Choose</Button>
          </form>
          {approved.length === 0 && <p className="text-sm text-amber-700">Koi APPROVED template nahi hai. Templates page par Sync karein ya naya banayein.</p>}

          {tpl && (
            <form action={createCampaign} className="space-y-4">
              <input type="hidden" name="templateId" value={tpl.id} />
              <Input name="name" label="2. Campaign name" required placeholder="Diwali offer" />
              <Select name="tag" label="3. Audience" defaultValue="">
                <option value="">Sab contacts ({all})</option>
                {tags.map((t) => <option key={t.tag} value={t.tag}>Tag: {t.tag} ({t.n})</option>)}
              </Select>
              {tpl.headerFormat && tpl.headerFormat !== "TEXT" && (
                <Input name="headerMediaUrl" label={`${tpl.headerFormat} ka public URL`} type="url" required placeholder="https://..." />
              )}
              {Array.from({ length: tpl.bodyVarCount }, (_, i) => (
                <Input key={i} name={`var${i + 1}`} label={`Variable {{${i + 1}}}`} required
                  defaultValue={i === 0 ? "{{name}}" : ""}
                  hint={i === 0 ? "{{name}} = contact ka naam, {{phone}} = number, ya koi bhi text" : undefined} />
              ))}
              <Input name="scheduledAt" type="datetime-local" label="4. Schedule (IST, khaali = abhi bhejo)" />
              <Button type="submit">Launch campaign</Button>
            </form>
          )}
        </Card>
        {tpl && (
          <Card title="Preview">
            <div className="rounded-lg bg-[#e7ffdb] p-3 text-sm whitespace-pre-wrap shadow-sm">{tpl.bodyText}</div>
          </Card>
        )}
      </div>
    </>
  );
}
