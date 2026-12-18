import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db, botRules } from "@/db";
import { requireUser } from "@/lib/auth";
import { STAGES, STAGE_LABEL, getSettings, matchRule } from "@/lib/bot";
import { Card, Input, Textarea, Select, Button, Flash, PageHeader, Badge, Table } from "@/components/ui";
import { saveRule, deleteRule, addSampleRules, saveBotSettings } from "../crm-actions";

export default async function ChatbotPage(props: PageProps<"/app/chatbot">) {
  const sp = await props.searchParams;
  const user = await requireUser();
  const [rules, settings] = await Promise.all([
    db.select().from(botRules).where(eq(botRules.userId, user.id)).orderBy(asc(botRules.sortOrder), asc(botRules.createdAt)),
    getSettings(user.id),
  ]);
  const editId = String(sp.edit ?? "");
  const edit = rules.find((r) => r.id === editId);
  const test = String(sp.test ?? "").trim();
  const testHit = test ? matchRule(rules, test) : null;

  return (
    <>
      <PageHeader title="Chatbot builder" desc="Keyword se auto-reply, buttons, tags aur lead stage. Rule match na ho to AI reply karega (agar on hai)." />
      <Flash error={sp.error} ok={sp.ok} />

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Card title="Chatbot settings">
          <form action={saveBotSettings} className="space-y-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="botEnabled" defaultChecked={settings?.botEnabled ?? true} /> Chatbot aur AI auto-reply ON
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="welcomeEnabled" defaultChecked={settings?.welcomeEnabled ?? false} /> Naye customer ko welcome message bhejein
            </label>
            <Textarea name="welcomeText" label="Welcome message" rows={3} defaultValue={settings?.welcomeText ?? ""}
              placeholder="Namaste! LAS Media Agency mein aapka swagat hai. Aap kya jaanna chahte hain?" />
            <Input name="welcomeButtons" label="Welcome buttons (max 3, comma se alag, 20 akshar tak)" defaultValue={(settings?.welcomeButtons ?? []).join(", ")}
              placeholder="Price, Services, Talk to team" />
            <Button>Save settings</Button>
          </form>
          <p className="mt-3 text-xs text-slate-500">
            WhatsApp rule: bot sirf tab reply karta hai jab customer ne message bheja ho (24 ghante ki window). Aap inbox se reply karte hain to us chat mein bot 60 minute ke liye ruk jaata hai.
          </p>
        </Card>

        <Card title="Bot test karein">
          <form className="flex gap-2">
            <input name="test" defaultValue={test} placeholder="Customer ka message likhein, jaise: price kya hai" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <Button variant="secondary">Test</Button>
          </form>
          {test && (
            <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm">
              {testHit ? (
                <>
                  <div className="mb-1 text-xs text-slate-500">Match: <b>{testHit.keywords}</b></div>
                  <div className="whitespace-pre-wrap rounded-lg bg-emerald-100 p-2">{testHit.reply}</div>
                  {testHit.buttons.length > 0 && <div className="mt-2 flex gap-2">{testHit.buttons.map((b) => <Badge key={b} tone="blue">{b}</Badge>)}</div>}
                </>
              ) : (
                <div className="text-slate-600">Koi rule match nahi hua. {settings?.aiEnabled ? "Is message ka jawab AI dega." : <>AI off hai. <Link href="/app/automation" className="text-emerald-700">AI on karein →</Link></>}</div>
              )}
            </div>
          )}
        </Card>
      </div>

      <Card title={edit ? "Rule edit karein" : "Naya rule"} className="mb-6" actions={edit && <Link href="/app/chatbot" className="text-sm text-slate-500">Cancel</Link>}>
        <form action={saveRule} className="grid gap-3 md:grid-cols-2" key={edit?.id ?? "new"}>
          {edit && <input type="hidden" name="id" value={edit.id} />}
          <Input name="keywords" label="Keywords (comma se alag)" required defaultValue={edit?.keywords} placeholder="price, rate, kitna" />
          <Select name="matchType" label="Match" defaultValue={edit?.matchType ?? "contains"}>
            <option value="contains">Message mein kahin bhi ho</option>
            <option value="exact">Poora message yahi ho</option>
          </Select>
          <div className="md:col-span-2"><Textarea name="reply" label="Bot ka reply" rows={3} required defaultValue={edit?.reply} /></div>
          <Input name="buttons" label="Reply buttons (max 3, comma se alag)" defaultValue={edit?.buttons.join(", ")} placeholder="Book demo, Talk to team" />
          <Input name="addTag" label="Tag lagayein (optional)" defaultValue={edit?.addTag ?? ""} placeholder="price-enquiry" />
          <Select name="setStage" label="Lead stage badlein (optional)" defaultValue={edit?.setStage ?? ""}>
            <option value="">Mat badlo</option>
            {STAGES.map((s) => <option key={s} value={s}>{STAGE_LABEL[s]}</option>)}
          </Select>
          <Input name="sortOrder" type="number" label="Priority (chhota number pehle)" defaultValue={edit?.sortOrder ?? rules.length} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={edit?.active ?? true} /> Active</label>
          <div><Button>{edit ? "Update rule" : "Add rule"}</Button></div>
        </form>
      </Card>

      <Card title={`Rules (${rules.length})`} actions={rules.length === 0 && (
        <form action={addSampleRules}><Button variant="secondary">Sample rules add karein</Button></form>
      )}>
        <Table head={["#", "Keywords", "Reply", "Action", "Hits", ""]} empty={rules.length === 0 && <p className="p-4 text-sm text-slate-500">Abhi koi rule nahi hai.</p>}>
          {rules.map((r) => (
            <tr key={r.id} className={r.active ? "" : "opacity-50"}>
              <td className="px-3 py-2">{r.sortOrder}</td>
              <td className="px-3 py-2"><div className="font-medium">{r.keywords}</div><div className="text-xs text-slate-500">{r.matchType}</div></td>
              <td className="max-w-sm px-3 py-2"><div className="line-clamp-2">{r.reply}</div>{r.buttons.length > 0 && <div className="text-xs text-sky-700">[{r.buttons.join(" | ")}]</div>}</td>
              <td className="px-3 py-2 text-xs">{r.addTag && <div>tag: {r.addTag}</div>}{r.setStage && <div>stage: {r.setStage}</div>}</td>
              <td className="px-3 py-2">{r.hits}</td>
              <td className="px-3 py-2">
                <div className="flex gap-2">
                  <Link href={`/app/chatbot?edit=${r.id}`} className="text-emerald-700">Edit</Link>
                  <form action={deleteRule}><input type="hidden" name="id" value={r.id} /><button className="text-red-600">Delete</button></form>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
