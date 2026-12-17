import { IconBot, IconCheck, IconSend, IconUsers, IconSpark, IconChart } from "./icons";

/* Hero: dashboard + phone illustration, drawn with HTML so it stays sharp and on-brand. */
export function HeroMockup() {
  const bars = [38, 52, 44, 66, 58, 80, 92];
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-emerald-200/60 via-emerald-100/40 to-white blur-2xl" />
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-emerald-900/10">
        <div className="flex items-center gap-1.5 pb-3">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-200" /><span className="h-2.5 w-2.5 rounded-full bg-slate-200" /><span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
          <span className="ml-3 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500">apicrm.lasmediaagency.online/app</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            ["Leads aaj", "248", "+18%"],
            ["Messages sent", "12,480", "98% delivered"],
            ["AI replies", "1,036", "24x7 on"],
          ].map(([k, v, s]) => (
            <div key={k} className="rounded-xl bg-emerald-50 p-3">
              <div className="text-[10px] font-medium text-emerald-800">{k}</div>
              <div className="mt-1 text-lg font-bold text-slate-900">{v}</div>
              <div className="text-[10px] text-emerald-700">{s}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-5 gap-3">
          <div className="col-span-3 rounded-xl border border-slate-100 p-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700"><span>Campaign performance</span><span className="text-emerald-700">Is hafte</span></div>
            <div className="mt-3 flex h-24 items-end gap-2">
              {bars.map((h, i) => (
                <div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-emerald-600 to-emerald-400" style={{ height: `${h}%` }} />
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[9px] text-slate-400"><span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span></div>
          </div>
          <div className="col-span-2 space-y-2 rounded-xl border border-slate-100 p-3">
            <div className="text-[11px] font-semibold text-slate-700">Naye leads</div>
            {[["Rahul S.", "Meta Ad"], ["Priya K.", "Website"], ["Aman G.", "WhatsApp"], ["Neha J.", "Meta Ad"]].map(([n, s]) => (
              <div key={n} className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-800">{n[0]}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[11px] font-medium text-slate-800">{n}</div>
                  <div className="text-[9px] text-slate-400">{s}</div>
                </div>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute -bottom-10 -left-6 hidden w-44 rounded-[1.6rem] border-4 border-slate-900 bg-slate-900 shadow-2xl sm:block">
        <div className="rounded-[1.2rem] bg-[#ece5dd] p-2">
          <div className="-mx-2 -mt-2 mb-2 flex items-center gap-2 rounded-t-[1.2rem] bg-emerald-700 px-2 py-2 text-white">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20"><IconBot className="h-3 w-3" /></span>
            <span className="text-[10px] font-semibold">Your Business</span>
          </div>
          <Bubble side="in">Hi, price list bhejo</Bubble>
          <Bubble side="out">Namaste! 🙏 Ye rahi price list. Kaunsa plan dekhna hai?</Bubble>
          <div className="mt-1 grid gap-1">
            {["Starter", "Growth", "Pro"].map((b) => (
              <span key={b} className="rounded-md bg-white py-1 text-center text-[9px] font-medium text-emerald-700">{b}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute -right-4 -top-6 hidden items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-xl sm:flex">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white"><IconCheck className="h-4 w-4" /></span>
        <div><div className="text-[11px] font-semibold text-slate-800">Campaign delivered</div><div className="text-[10px] text-slate-500">5,000 customers · 2 min</div></div>
      </div>
      <div className="absolute -right-6 bottom-16 hidden items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-xl md:flex">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700"><IconSpark className="h-4 w-4" /></span>
        <div><div className="text-[11px] font-semibold text-slate-800">AI ne lead qualify kiya</div><div className="text-[10px] text-slate-500">Hot lead · Score 92</div></div>
      </div>
    </div>
  );
}

export function Bubble({ side, children }: { side: "in" | "out"; children: React.ReactNode }) {
  return (
    <div className={`mb-1 flex ${side === "out" ? "justify-end" : "justify-start"}`}>
      <span className={`max-w-[85%] rounded-lg px-2 py-1 text-[10px] leading-snug shadow-sm ${side === "out" ? "bg-[#dcf8c6] text-slate-800" : "bg-white text-slate-800"}`}>{children}</span>
    </div>
  );
}

/* Infographic: how the official WhatsApp Cloud API connects the business to customers. */
export function ApiFlow() {
  const nodes = [
    { t: "Aapka business", d: "Campaign, reply ya automation shuru", icon: <IconUsers className="h-6 w-6" /> },
    { t: "API CRM", d: "Contacts, templates aur AI yahan manage", icon: <IconSpark className="h-6 w-6" /> },
    { t: "WhatsApp Cloud API", d: "Meta ka official server message deliver karta hai", icon: <IconSend className="h-6 w-6" /> },
    { t: "Customer ka WhatsApp", d: "Green tick ke saath trusted message", icon: <IconCheck className="h-6 w-6" /> },
  ];
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-4">
        {nodes.map((n, i) => (
          <div key={n.t} className="relative">
            <div className="h-full rounded-2xl border border-emerald-100 bg-white p-5 text-center shadow-sm">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30">{n.icon}</div>
              <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">Step {i + 1}</div>
              <h4 className="mt-1 font-semibold text-slate-900">{n.t}</h4>
              <p className="mt-1 text-xs text-slate-500">{n.d}</p>
            </div>
            {i < nodes.length - 1 && (
              <div className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-emerald-600 text-xs text-white md:flex">→</div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/60 p-4 text-sm text-emerald-900 md:flex-row md:justify-center">
        <span className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white">Webhook</span>
        <span>Meta har message ka status aur customer ka reply turant wapas bhejta hai:</span>
        <span className="flex flex-wrap gap-2">
          {["Sent", "Delivered", "Read", "Replied"].map((s) => (
            <span key={s} className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-emerald-800 shadow-sm">✓ {s}</span>
          ))}
        </span>
      </div>
    </div>
  );
}

/* Chatbot demo: a conversation and the flow behind it. */
export function ChatbotDemo() {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2">
      <div className="mx-auto w-72 rounded-[2.2rem] border-[6px] border-slate-900 bg-slate-900 shadow-2xl">
        <div className="overflow-hidden rounded-[1.8rem] bg-[#ece5dd]">
          <div className="flex items-center gap-2 bg-emerald-700 px-4 py-3 text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20"><IconBot className="h-5 w-5" /></span>
            <div><div className="text-sm font-semibold">Sharma Properties</div><div className="text-[10px] text-emerald-100">Business account · online</div></div>
          </div>
          <div className="space-y-1 p-3 text-xs">
            <Bubble side="in">Hi, 2BHK flat chahiye Ludhiana mein</Bubble>
            <Bubble side="out">Namaste! 🏠 Aapka budget kya hai?</Bubble>
            <div className="flex justify-end gap-1">
              {["30-40 Lakh", "40-60 Lakh", "60L+"].map((b) => (
                <span key={b} className="rounded-md bg-white px-1.5 py-1 text-[9px] font-medium text-emerald-700 shadow-sm">{b}</span>
              ))}
            </div>
            <Bubble side="in">40-60 Lakh</Bubble>
            <Bubble side="out">Badhiya! Aapke budget mein 6 options hain. Site visit ke liye kab free ho?</Bubble>
            <Bubble side="in">Sunday 11 baje</Bubble>
            <Bubble side="out">✅ Sunday 11 AM visit book ho gaya. Hamari team aapko call karegi.</Bubble>
            <div className="mx-auto w-fit rounded-md bg-emerald-100 px-2 py-0.5 text-[9px] font-medium text-emerald-800">Lead saved · Tag: Hot · Assigned to sales</div>
          </div>
        </div>
      </div>
      <div>
        <div className="space-y-3">
          {[
            ["Trigger", "Customer ne \"Hi\" bheja ya ad par click kiya"],
            ["Sawal", "Bot budget, location aur zarurat poochta hai"],
            ["Buttons", "Customer ek tap mein jawab deta hai"],
            ["AI jawab", "Product, price aur FAQ ka sahi jawab turant"],
            ["Lead save", "Naam, number, tags CRM mein apne aap"],
            ["Handover", "Hot lead aapki team ko inbox mein mil jaata hai"],
          ].map(([t, d], i) => (
            <div key={t} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">{i + 1}</span>
                {i < 5 && <span className="w-px flex-1 bg-emerald-200" />}
              </div>
              <div className="pb-3">
                <div className="font-semibold text-slate-900">{t}</div>
                <div className="text-sm text-slate-600">{d}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* Leads pipeline board with a small chart. */
export function LeadsBoard() {
  const cols = [
    { t: "Naye leads", n: 128, people: [["Rahul Sharma", "Meta Ad · 2 min"], ["Simran Kaur", "Website form"], ["Vikas Jain", "WhatsApp"]] },
    { t: "Interested", n: 64, people: [["Priya Kapoor", "Price maanga"], ["Arjun Mehta", "Catalogue dekha"]] },
    { t: "Follow-up", n: 37, people: [["Neha Gupta", "Kal 5 PM call"], ["Rohit Arora", "Reminder set"]] },
    { t: "Converted", n: 22, people: [["Aman Gill", "₹24,999 paid"], ["Kiran Bedi", "₹9,999 paid"]] },
  ];
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-xl shadow-emerald-900/5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="font-semibold text-slate-900">Lead pipeline</div>
        <div className="flex flex-wrap gap-2 text-xs">
          {["Meta Ads", "Website", "WhatsApp", "Google Sheet"].map((s) => (
            <span key={s} className="rounded-full bg-emerald-50 px-2.5 py-1 font-medium text-emerald-800">{s}</span>
          ))}
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        {cols.map((c, ci) => (
          <div key={c.t} className="rounded-2xl bg-slate-50 p-3">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-800">{c.t}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${ci === 3 ? "bg-emerald-600 text-white" : "bg-white text-slate-600"}`}>{c.n}</span>
            </div>
            <div className="space-y-2">
              {c.people.map(([n, d]) => (
                <div key={n} className="rounded-xl bg-white p-2.5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">{n[0]}</span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-slate-800">{n}</div>
                      <div className="truncate text-[10px] text-slate-500">{d}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {[
          ["Response time", "12 sec", "AI auto-reply"],
          ["Conversion", "17%", "Lead se customer"],
          ["Follow-ups", "0 miss", "Automatic reminders"],
        ].map(([k, v, s]) => (
          <div key={k} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white"><IconChart className="h-5 w-5" /></span>
            <div><div className="text-xs text-slate-500">{k}</div><div className="text-lg font-bold text-slate-900">{v}</div><div className="text-[10px] text-emerald-700">{s}</div></div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-center text-[10px] text-slate-400">Demo dashboard: numbers sirf example ke liye hain.</p>
    </div>
  );
}

/* AI hub infographic. */
export function AiHub({ items }: { items: Array<{ t: string; icon: React.ReactNode }> }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md">
      <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <circle cx="200" cy="200" r="150" fill="none" stroke="#a7f3d0" strokeDasharray="4 8" />
        <circle cx="200" cy="200" r="95" fill="none" stroke="#d1fae5" />
        {items.map((_, i) => {
          const a = (i / items.length) * Math.PI * 2 - Math.PI / 2;
          return <line key={i} x1="200" y1="200" x2={200 + Math.cos(a) * 150} y2={200 + Math.sin(a) * 150} stroke="#6ee7b7" strokeWidth="1.5" />;
        })}
      </svg>
      <div className="absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-2xl shadow-emerald-600/40">
        <IconSpark className="h-8 w-8" />
        <span className="mt-1 text-sm font-bold">AI Brain</span>
      </div>
      {items.map((it, i) => {
        const a = (i / items.length) * Math.PI * 2 - Math.PI / 2;
        const x = 50 + Math.cos(a) * 37.5;
        const y = 50 + Math.sin(a) * 37.5;
        return (
          <div key={it.t} className="absolute flex w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center" style={{ left: `${x}%`, top: `${y}%` }}>
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-lg ring-1 ring-emerald-100">{it.icon}</span>
            <span className="mt-1 rounded-md bg-white/90 px-1.5 text-[11px] font-semibold leading-tight text-slate-800">{it.t}</span>
          </div>
        );
      })}
    </div>
  );
}
