import { eq } from "drizzle-orm";
import { db, channels } from "@/db";
import { requireUser } from "@/lib/auth";
import { APP_URL } from "@/lib/config";
import { Card, Input, Button, Flash, PageHeader, Badge, statusTone } from "@/components/ui";
import { connectWhatsApp, disconnectWhatsApp, sendTestMessage } from "../actions";

export default async function WhatsAppPage(props: PageProps<"/app/whatsapp">) {
  const sp = await props.searchParams;
  const user = await requireUser();
  const [chan] = await db.select().from(channels).where(eq(channels.userId, user.id)).limit(1);
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || "(admin ne set nahi kiya)";

  return (
    <>
      <PageHeader title="WhatsApp Setup" desc="Apna Meta WhatsApp Cloud API number connect karein" />
      <Flash error={sp.error} ok={sp.ok} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={chan ? "Connected number" : "Connect karein"}>
          {chan && (
            <div className="mb-5 rounded-lg bg-emerald-50 p-4 text-sm">
              <div className="flex items-center gap-2 font-semibold">
                {chan.verifiedName} <Badge tone={statusTone(chan.status)}>{chan.status}</Badge>
              </div>
              <div>{chan.displayPhone}</div>
              <div className="text-slate-500">Quality: {chan.qualityRating ?? "-"} · WABA {chan.wabaId}</div>
            </div>
          )}
          <form action={connectWhatsApp} className="space-y-4">
            <Input name="phoneNumberId" label="Phone Number ID" defaultValue={chan?.phoneNumberId} required />
            <Input name="wabaId" label="WhatsApp Business Account ID (WABA ID)" defaultValue={chan?.wabaId} required />
            <Input
              name="accessToken"
              type="password"
              label="Permanent access token"
              placeholder={chan ? "•••••• (change karna ho to hi bharein)" : "EAAG..."}
              required={!chan}
              autoComplete="off"
              hint="System User se banaya hua never-expire token. Ye encrypt karke save hota hai."
            />
            <Input name="appSecret" type="password" label="App secret (optional)" autoComplete="off" hint="Webhook signature check ke liye" />
            <Button type="submit">{chan ? "Update" : "Connect"}</Button>
          </form>
          {chan && (
            <form action={disconnectWhatsApp} className="mt-4">
              <Button variant="secondary" type="submit">Disconnect</Button>
            </form>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Webhook (Meta App mein daalein)">
            <p className="mb-3 text-sm text-slate-600">
              developers.facebook.com → aapki App → WhatsApp → Configuration → Webhook mein ye do cheezein daalein, phir
              <b> messages</b> field subscribe karein.
            </p>
            <div className="space-y-2 text-sm">
              <div><div className="text-xs text-slate-500">Callback URL</div><code className="block break-all rounded bg-slate-100 p-2">{APP_URL}/api/webhooks/whatsapp</code></div>
              <div><div className="text-xs text-slate-500">Verify token</div><code className="block break-all rounded bg-slate-100 p-2">{verifyToken}</code></div>
            </div>
          </Card>
          {chan && (
            <Card title="Test message">
              <form action={sendTestMessage} className="flex items-end gap-2">
                <div className="flex-1"><Input name="to" label="Apna mobile number" placeholder="98765 43210" required /></div>
                <Button type="submit">Send</Button>
              </form>
              <p className="mt-2 text-xs text-slate-500">Meta ka &quot;hello_world&quot; template bhejta hai (agar aapke account mein hai).</p>
            </Card>
          )}
          <Card title="Token kaise banayein">
            <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-600">
              <li>business.facebook.com → Settings → Users → System users → Add (Admin)</li>
              <li>Add assets: apni App aur WhatsApp account (Full control)</li>
              <li>Generate token → App chunein → Expiry: Never</li>
              <li>Permissions: whatsapp_business_messaging, whatsapp_business_management</li>
              <li>Phone Number ID aur WABA ID: WhatsApp Manager → Phone numbers</li>
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
