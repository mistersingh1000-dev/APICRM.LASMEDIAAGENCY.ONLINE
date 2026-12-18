import { and, eq } from "drizzle-orm";
import { db, templates } from "@/db";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/bot";
import { aiConfigured, AI_MODEL } from "@/lib/ai";
import { APP_URL } from "@/lib/config";
import { Card, Input, Textarea, Select, Button, Flash, PageHeader, Badge } from "@/components/ui";
import { saveAiSettings, saveFollowupSettings, regenerateLeadKey } from "../crm-actions";

export default async function AutomationPage(props: PageProps<"/app/automation">) {
  const sp = await props.searchParams;
  const user = await requireUser();
  const [settings, approved] = await Promise.all([
    getSettings(user.id),
    db.select().from(templates).where(and(eq(templates.userId, user.id), eq(templates.status, "APPROVED"))),
  ]);
  const aiReady = aiConfigured();
  const leadUrl = settings?.leadKey ? `${APP_URL}/api/leads/${settings.leadKey}` : null;

  return (
    <>
      <PageHeader title="AI & Automation" desc="AI auto-reply, auto follow-up aur leads ko apne-aap CRM mein laana." />
      <Flash error={sp.error} ok={sp.ok} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="🤖 AI auto-reply" actions={<Badge tone={aiReady ? "green" : "amber"}>{aiReady ? "AI ready" : "AI key pending"}</Badge>}>
          {!aiReady && (
            <p className="mb-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
              Admin ne abhi AI key set nahi ki hai. Settings save ho jayengi, par AI reply key lagne ke baad hi jayega.
            </p>
          )}
          <form action={saveAiSettings} className="space-y-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="aiEnabled" defaultChecked={settings?.aiEnabled ?? false} /> Jab koi chatbot rule match na ho, AI jawab de
            </label>
            <Textarea name="businessInfo" label="Business ki jaankari (AI sirf isi se jawab dega)" rows={8} defaultValue={settings?.businessInfo ?? ""}
              placeholder={"Business: LAS Media Agency, Ludhiana\nServices: Meta Ads, Google Ads, Website, WhatsApp API\nPrice: Starter ₹999/month ...\nTiming: 10am-7pm, Mon-Sat\nContact: ..."} />
            <Select name="aiTone" label="Tone" defaultValue={settings?.aiTone ?? "friendly"}>
              <option value="friendly">Friendly</option>
              <option value="professional">Professional</option>
              <option value="short and to the point">Short &amp; direct</option>
              <option value="sales-focused, nudging politely towards booking a call">Sales focused</option>
            </Select>
            <Input name="aiHandoffText" label="Jab AI ko jawab na pata ho, ye bheje" defaultValue={settings?.aiHandoffText ?? ""}
              placeholder="Thank you! Hamari team jaldi aapse contact karegi." />
            <Button>Save AI settings</Button>
          </form>
          <p className="mt-3 text-xs text-slate-500">AI pichhle ~12 messages padhkar customer ki bhasha (Hindi/Hinglish/Punjabi/English) mein chhota jawab deta hai. Model: {AI_MODEL}.</p>
        </Card>

        <div className="space-y-6">
          <Card title="⏰ Auto follow-up">
            <form action={saveFollowupSettings} className="space-y-3">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="followupEnabled" defaultChecked={settings?.followupEnabled ?? false} /> Jawab na aane par ek baar follow-up bhejein
              </label>
              <Input name="followupHours" type="number" min={1} max={720} label="Kitne ghante baad" defaultValue={settings?.followupHours ?? 24} />
              <Select name="followupTemplateId" label="Approved template (24 ghante baad sirf template ja sakta hai)" defaultValue={settings?.followupTemplateId ?? ""}>
                <option value="">Template chunein</option>
                {approved.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.language})</option>)}
              </Select>
              <Button>Save follow-up</Button>
            </form>
            <p className="mt-3 text-xs text-slate-500">Template ke {"{{1}}"}, {"{{2}}"} mein customer ka naam bhara jaata hai. Converted aur Lost leads ko follow-up nahi jaata. Follow-up roz cron run par bheje jaate hain.</p>
          </Card>

          <Card title="🔗 Lead webhook (Meta Ads, website, Google Sheet)">
            {leadUrl ? (
              <>
                <p className="mb-2 text-sm">Is URL par <b>POST</b> karein: <code>name</code>, <code>phone</code>, <code>source</code>, <code>notes</code>, <code>tags</code></p>
                <code className="block break-all rounded-lg bg-slate-100 p-3 text-xs">{leadUrl}</code>
                <p className="mt-2 text-xs text-slate-500">Zapier / Make / Pabbly mein Facebook Lead Ads ya Google Sheets trigger lagakar &quot;Webhook POST&quot; action mein ye URL daalein. Website form bhi seedha yahan bhej sakta hai. Lead pipeline mein &quot;New&quot; mein aa jayegi.</p>
              </>
            ) : (
              <p className="mb-2 text-sm text-slate-600">Abhi lead webhook URL nahi bana hai.</p>
            )}
            <form action={regenerateLeadKey} className="mt-3">
              <Button variant="secondary">{leadUrl ? "Naya URL banayein" : "Lead webhook URL banayein"}</Button>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
