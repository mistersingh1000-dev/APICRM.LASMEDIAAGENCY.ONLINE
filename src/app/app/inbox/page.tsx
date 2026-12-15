import Link from "next/link";
import { and, eq, sql, asc } from "drizzle-orm";
import { db, messages, contacts } from "@/db";
import { requireUser } from "@/lib/auth";
import { Card, PageHeader, Button, Flash, fmtDate } from "@/components/ui";
import { replyMessage } from "../actions";
import { within24h } from "@/lib/phone";

export default async function InboxPage(props: PageProps<"/app/inbox">) {
  const sp = await props.searchParams;
  const user = await requireUser();
  const phone = String(sp.phone ?? "").replace(/\D/g, "");

  const threads = (
    await db.execute<{ phone: string; name: string | null; last_at: string; last_body: string }>(sql`
      select distinct on (m.phone) m.phone, c.name, m.created_at as last_at, m.body as last_body
      from messages m left join contacts c on c.user_id = m.user_id and c.phone = m.phone
      where m.user_id = ${user.id} and m.phone in (select phone from messages where user_id = ${user.id} and direction = 'in')
      order by m.phone, m.created_at desc`)
  ).rows.sort((a, b) => +new Date(b.last_at) - +new Date(a.last_at)).slice(0, 100);

  const convo = phone
    ? await db.select().from(messages).where(and(eq(messages.userId, user.id), eq(messages.phone, phone))).orderBy(asc(messages.createdAt)).limit(300)
    : [];
  const [contact] = phone
    ? await db.select().from(contacts).where(and(eq(contacts.userId, user.id), eq(contacts.phone, phone))).limit(1)
    : [];
  const lastIn = [...convo].reverse().find((m) => m.direction === "in");
  const windowOpen = within24h(lastIn?.createdAt);

  return (
    <>
      <PageHeader title="Inbox" desc="Customers ke reply yahan aate hain (webhook connect hona chahiye)" />
      <Flash error={sp.error} />
      <div className="grid gap-4 md:grid-cols-[280px_1fr]">
        <Card className="max-h-[70vh] overflow-y-auto !p-2">
          {threads.length === 0 && <p className="p-4 text-sm text-slate-500">Abhi koi reply nahi aaya</p>}
          {threads.map((t) => (
            <Link key={t.phone} href={`/app/inbox?phone=${t.phone}`}
              className={`block rounded-lg px-3 py-2 text-sm hover:bg-slate-50 ${t.phone === phone ? "bg-emerald-50" : ""}`}>
              <div className="font-medium">{t.name || `+${t.phone}`}</div>
              <div className="truncate text-xs text-slate-500">{t.last_body}</div>
            </Link>
          ))}
        </Card>
        <Card title={phone ? `${contact?.name || ""} +${phone}` : "Chat chunein"}>
          {phone && (
            <>
              <div className="mb-4 max-h-[55vh] space-y-2 overflow-y-auto rounded-lg bg-[#efeae2] p-3">
                {convo.map((m) => (
                  <div key={m.id} className={`flex ${m.direction === "out" ? "justify-end" : ""}`}>
                    <div className={`max-w-[75%] rounded-lg px-3 py-2 text-sm shadow-sm whitespace-pre-wrap ${m.direction === "out" ? "bg-[#d9fdd3]" : "bg-white"}`}>
                      {m.body || <i className="text-slate-400">(template / media)</i>}
                      <div className="mt-1 text-right text-[10px] text-slate-500">{fmtDate(m.createdAt)} {m.direction === "out" && `· ${m.status}`}</div>
                    </div>
                  </div>
                ))}
              </div>
              {windowOpen ? (
                <form action={replyMessage} className="flex gap-2">
                  <input type="hidden" name="phone" value={phone} />
                  <input name="text" required placeholder="Reply likhein..." className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <Button type="submit">Send</Button>
                </form>
              ) : (
                <p className="text-xs text-slate-500">24 ghante ki window band hai. Ab sirf template message bhej sakte hain (Campaign se).</p>
              )}
            </>
          )}
        </Card>
      </div>
    </>
  );
}
