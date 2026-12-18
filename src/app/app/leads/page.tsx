import Link from "next/link";
import { and, eq, desc, ilike, or, sql } from "drizzle-orm";
import { db, contacts } from "@/db";
import { requireUser } from "@/lib/auth";
import { STAGES, STAGE_LABEL } from "@/lib/bot";
import { Card, Input, Textarea, Select, Button, Flash, PageHeader, Badge, fmtDate } from "@/components/ui";
import { addLead, moveLead, updateLead } from "../crm-actions";

const COLORS: Record<string, string> = {
  new: "border-t-sky-500",
  interested: "border-t-amber-500",
  follow_up: "border-t-violet-500",
  converted: "border-t-emerald-500",
  lost: "border-t-slate-400",
};

const toLocal = (d: Date | null) =>
  d ? new Date(d.getTime() + 5.5 * 3600_000).toISOString().slice(0, 16) : "";

export default async function LeadsPage(props: PageProps<"/app/leads">) {
  const sp = await props.searchParams;
  const user = await requireUser();
  const q = String(sp.q ?? "").trim();
  const id = String(sp.id ?? "");

  const where = and(
    eq(contacts.userId, user.id),
    q ? or(ilike(contacts.name, `%${q}%`), ilike(contacts.phone, `%${q.replace(/\D/g, "") || q}%`), ilike(contacts.source, `%${q}%`)) : undefined,
  );
  const [rows, counts, [sel]] = await Promise.all([
    db.execute<{ id: string; name: string; phone: string; stage: string; score: number; source: string; tags: string[]; follow_up_at: Date | null; last_inbound_at: Date | null }>(sql`
      select * from (
        select id, name, phone, stage, score, source, tags, follow_up_at, last_inbound_at,
          row_number() over (partition by stage order by score desc, coalesce(last_inbound_at, created_at) desc) as rn
        from contacts where ${where}
      ) x where rn <= 40`),
    db.select({ stage: contacts.stage, n: sql<number>`count(*)::int` }).from(contacts).where(where).groupBy(contacts.stage),
    id ? db.select().from(contacts).where(and(eq(contacts.id, id), eq(contacts.userId, user.id))).limit(1) : Promise.resolve([]),
  ]);
  const countOf = (s: string) => counts.find((c) => c.stage === s)?.n ?? 0;
  const total = counts.reduce((a, c) => a + c.n, 0);
  const won = countOf("converted");

  return (
    <>
      <PageHeader
        title="Leads pipeline"
        desc={`${total} leads · ${won} converted${total ? ` (${Math.round((won / total) * 100)}%)` : ""}`}
        actions={
          <form className="flex gap-2">
            <input name="q" defaultValue={q} placeholder="Naam, number ya source" className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <Button variant="secondary">Search</Button>
          </form>
        }
      />
      <Flash error={sp.error} ok={sp.ok} />

      {sel && (
        <Card title={`Lead: ${sel.name || "+" + sel.phone}`} className="mb-6" actions={<Link href="/app/leads" className="text-sm text-slate-500">Close ✕</Link>}>
          <form action={updateLead} className="grid gap-3 md:grid-cols-2">
            <input type="hidden" name="id" value={sel.id} />
            <Input name="name" label="Naam" defaultValue={sel.name} />
            <Select name="stage" label="Stage" defaultValue={sel.stage}>
              {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
            </Select>
            <Input name="followUpAt" type="datetime-local" label="Follow-up reminder (IST)" defaultValue={toLocal(sel.followUpAt)} />
            <Input name="tags" label="Tags (comma se alag)" defaultValue={sel.tags.join(", ")} />
            <Select name="bot" label="Chatbot / AI is lead ke liye" defaultValue="">
              <option value="">Jaisa hai waisa rakhein</option>
              <option value="on">On</option>
              <option value="off">Off (sirf manual reply)</option>
            </Select>
            <div className="text-sm text-slate-600">
              <div>Phone: +{sel.phone} · Source: {sel.source} · Score: {sel.score}</div>
              <div>Last message: {fmtDate(sel.lastInboundAt)}</div>
              <div>Bot: {sel.botPausedUntil && sel.botPausedUntil.getTime() > Date.now() ? `paused till ${fmtDate(sel.botPausedUntil)}` : "active"}</div>
              <Link href={`/app/inbox?phone=${sel.phone}`} className="text-emerald-700">Chat kholein →</Link>
            </div>
            <div className="md:col-span-2"><Textarea name="notes" label="Notes" rows={3} defaultValue={sel.notes} /></div>
            <div><Button>Save lead</Button></div>
          </form>
        </Card>
      )}

      <div className="grid gap-4 overflow-x-auto pb-2 md:grid-cols-5">
        {STAGES.map((stage) => (
          <div key={stage} className={`min-w-56 rounded-xl border border-t-4 border-slate-200 bg-slate-50 p-3 ${COLORS[stage]}`}>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold">{STAGE_LABEL[stage]}</span>
              <Badge>{countOf(stage)}</Badge>
            </div>
            <div className="space-y-2">
              {rows.rows.filter((r) => r.stage === stage).map((r) => (
                <div key={r.id} className="rounded-lg border border-slate-200 bg-white p-3 text-sm shadow-sm">
                  <Link href={`/app/leads?id=${r.id}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className="font-medium hover:text-emerald-700">
                    {r.name || "+" + r.phone}
                  </Link>
                  <div className="text-xs text-slate-500">+{r.phone}</div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    <Badge tone={r.score >= 30 ? "green" : r.score >= 10 ? "amber" : "slate"}>🔥 {r.score}</Badge>
                    <Badge tone="blue">{r.source}</Badge>
                    {r.tags.slice(0, 2).map((t) => <Badge key={t}>{t}</Badge>)}
                  </div>
                  {r.follow_up_at && <div className="mt-1 text-xs text-violet-700">⏰ {fmtDate(r.follow_up_at)}</div>}
                  <form action={moveLead} className="mt-2 flex gap-1">
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="return" value={`/app/leads${q ? `?q=${encodeURIComponent(q)}` : ""}`} />
                    <select name="stage" defaultValue={r.stage} className="w-full rounded border border-slate-200 px-1 py-1 text-xs">
                      {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
                    </select>
                    <button className="rounded bg-slate-800 px-2 text-xs text-white">Move</button>
                  </form>
                </div>
              ))}
              {countOf(stage) === 0 && <p className="text-xs text-slate-400">Koi lead nahi</p>}
            </div>
          </div>
        ))}
      </div>

      <Card title="Naya lead add karein" className="mt-6">
        <form action={addLead} className="grid gap-3 md:grid-cols-3">
          <Input name="name" label="Naam" />
          <Input name="phone" label="WhatsApp number" required placeholder="98765 43210" />
          <Select name="source" label="Source">
            {["manual", "meta_ads", "google_ads", "website", "walk_in", "referral"].map((s) => <option key={s}>{s}</option>)}
          </Select>
          <Select name="stage" label="Stage">
            {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
          </Select>
          <Input name="followUpAt" type="datetime-local" label="Follow-up (IST)" />
          <Input name="notes" label="Note" />
          <div><Button>Add lead</Button></div>
        </form>
        <p className="mt-3 text-xs text-slate-500">
          Meta Ads, website form ya Google Sheet se leads apne-aap laane ke liye <Link href="/app/automation" className="text-emerald-700">AI &amp; Automation</Link> mein lead webhook URL dekhein.
        </p>
      </Card>
    </>
  );
}
