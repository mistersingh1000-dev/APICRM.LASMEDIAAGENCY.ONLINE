import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db, plans } from "@/db";
import { COMPANY } from "@/lib/config";
import { Logo } from "@/components/logo";
import { getUser } from "@/lib/auth";
import { inr } from "@/components/ui";
import {
  IconArrow, IconBolt, IconBook, IconBot, IconBuilding, IconCalendar, IconCart, IconChart, IconChat, IconCheck, IconClock,
  IconFlow, IconFood, IconHeart, IconInbox, IconMega, IconPhone, IconPlug, IconSend, IconSheet, IconShield, IconSpark,
  IconTag, IconTarget, IconTemplate, IconUsers,
} from "@/components/landing/icons";
import { AiHub, ApiFlow, ChatbotDemo, HeroMockup, LeadsBoard } from "@/components/landing/mockups";

export const dynamic = "force-dynamic";

type ShowPlan = {
  id: string;
  name: string;
  description: string | null;
  priceMonthly: number;
  priceYearly: number;
  contactLimit: number;
  monthlyMessageLimit: number;
  features: string;
  popular: boolean;
};

/* Sample plans shown until real plans are added from the admin panel. */
const SAMPLE_PLANS: ShowPlan[] = [
  {
    id: "starter", name: "Starter", description: "Chhote business aur shuruaat ke liye",
    priceMonthly: 999, priceYearly: 9999, contactLimit: 2000, monthlyMessageLimit: 5000, popular: false,
    features: "1 WhatsApp number\nBulk campaigns\nTeam inbox (1 user)\nBasic chatbot (keyword replies)\nDelivery reports",
  },
  {
    id: "growth", name: "Growth", description: "Badhte business ke liye sabse best",
    priceMonthly: 2499, priceYearly: 24999, contactLimit: 10000, monthlyMessageLimit: 25000, popular: true,
    features: "AI auto-reply 24x7\nChatbot flow builder\nLead pipeline aur tags\nAutomation (welcome, follow-up)\nTeam inbox (3 users)\nMeta Ads leads sync",
  },
  {
    id: "pro", name: "Pro", description: "Agencies aur bade teams ke liye",
    priceMonthly: 4999, priceYearly: 49999, contactLimit: 50000, monthlyMessageLimit: 100000, popular: false,
    features: "Sab Growth features\nAI lead scoring\nUnlimited automations\nTeam inbox (10 users)\nAPI aur webhooks\nPriority support",
  },
];

const nav = [
  ["Features", "#features"], ["Meta API", "#meta-api"], ["Chatbot", "#chatbot"], ["Leads", "#leads"],
  ["Automation", "#automation"], ["AI", "#ai"], ["Pricing", "#pricing"], ["FAQ", "#faq"],
] as const;

const highlights = [
  { v: "24x7", k: "AI auto-reply", icon: <IconBot /> },
  { v: "Official", k: "WhatsApp Cloud API", icon: <IconShield /> },
  { v: "1-click", k: "Bulk campaigns", icon: <IconSend /> },
  { v: "1 din", k: "Mein setup", icon: <IconClock /> },
];

const features = [
  { t: "Bulk campaigns", d: "Approved template chuno, audience tag chuno aur hazaaron customers ko ek click mein message bhejo. Schedule bhi kar sakte ho.", icon: <IconMega /> },
  { t: "Official Cloud API", d: "Seedha Meta ki WhatsApp Cloud API. Aapka number, aapka data, ban ka risk kam.", icon: <IconShield /> },
  { t: "Live delivery reports", d: "Har message ka status dekho: sent, delivered, read ya failed, aur fail hone ki wajah bhi.", icon: <IconChart /> },
  { t: "Contacts aur tags", d: "CSV se contacts import karo, tags lagao aur sahi logon ko sahi offer bhejo.", icon: <IconTag /> },
  { t: "Team inbox", d: "Customer ka reply aate hi inbox mein dikhega. Puri team ek hi number se jawab de sakti hai.", icon: <IconInbox /> },
  { t: "Template manager", d: "Dashboard se hi naya template banao, Meta ko approval ke liye bhejo aur status track karo.", icon: <IconTemplate /> },
  { t: "Chatbot builder", d: "Buttons, list menu aur keyword replies se apna WhatsApp bot banao, bina coding.", icon: <IconBot /> },
  { t: "Lead management", d: "Har lead ka source, status aur follow-up date ek pipeline mein, koi lead miss nahi.", icon: <IconTarget /> },
  { t: "Integrations", d: "Meta Ads lead forms, website forms, Google Sheets aur webhooks se jodo.", icon: <IconPlug /> },
];

const automations = [
  { t: "Welcome message", d: "Naya customer \"Hi\" bheje to turant welcome aur menu.", icon: <IconChat /> },
  { t: "Auto follow-up", d: "Reply nahi aaya to 1 din, 3 din aur 7 din baad apne aap reminder.", icon: <IconClock /> },
  { t: "Drip campaigns", d: "Naye lead ko ek series mein offers, videos aur reviews bhejo.", icon: <IconFlow /> },
  { t: "Scheduled broadcast", d: "Festival offer abhi set karo, sahi din aur time par khud chala jayega.", icon: <IconCalendar /> },
  { t: "Auto tagging", d: "Customer ke jawab ke hisaab se tag lagta hai: Hot, Warm, Price-enquiry.", icon: <IconTag /> },
  { t: "Sheets aur webhook", d: "Har naya lead Google Sheet ya aapke CRM mein apne aap chala jaata hai.", icon: <IconSheet /> },
];

const aiItems = [
  { t: "Auto replies", icon: <IconChat className="h-5 w-5" /> },
  { t: "Lead scoring", icon: <IconTarget className="h-5 w-5" /> },
  { t: "Template writing", icon: <IconTemplate className="h-5 w-5" /> },
  { t: "Best send time", icon: <IconClock className="h-5 w-5" /> },
  { t: "Chat summary", icon: <IconBook className="h-5 w-5" /> },
  { t: "Mood detection", icon: <IconHeart className="h-5 w-5" /> },
];

const aiPoints = [
  ["Customer ke sawal samajh kar jawab", "Aapke products, price aur FAQ se seekh kar AI Hindi, English aur Hinglish mein jawab deta hai."],
  ["Hot lead pehle", "AI har chat padh kar lead ko score deta hai, taaki team pehle sabse garam lead ko call kare."],
  ["Template ek click mein", "Offer bataiye, AI Meta-friendly template likh deta hai jo approval ke liye ready ho."],
  ["Lambi chat ka saar", "Team member ko poori chat padhni nahi padti, AI 3 line mein summary de deta hai."],
];

const industries = [
  { t: "Real estate", d: "Site visit booking, project brochures aur follow-ups", icon: <IconBuilding /> },
  { t: "Coaching aur education", d: "Admission enquiry, fee reminders, class updates", icon: <IconBook /> },
  { t: "E-commerce", d: "Order updates, cart reminders, COD confirmation", icon: <IconCart /> },
  { t: "Clinics aur hospitals", d: "Appointment booking aur reminders", icon: <IconHeart /> },
  { t: "Restaurants", d: "Menu, table booking aur festival offers", icon: <IconFood /> },
  { t: "Agencies", d: "Clients ke leads aur campaigns ek jagah", icon: <IconUsers /> },
];

const steps = [
  { t: "Account banao", d: "Signup karo aur apna plan chuno.", icon: <IconUsers /> },
  { t: "Number connect karo", d: "Apna WhatsApp Cloud API number jodo. Hum setup mein help karte hain.", icon: <IconPhone /> },
  { t: "Contacts aur bot set karo", d: "Contacts import karo, chatbot aur automation on karo.", icon: <IconBot /> },
  { t: "Grow karo", d: "Campaign bhejo, leads pakdo aur reports dekho.", icon: <IconChart /> },
];

const faqs = [
  ["Kya mujhe apna WhatsApp Business API chahiye?", "Haan. Aap Meta par apna WhatsApp Cloud API number banate ho aur yahan connect karte ho. Setup mein hum help karte hain."],
  ["Business verification zaroori hai?", "Shuru karne ke liye nahi. Bina verification ke Meta 24 ghante mein 250 alag customers tak messages allow karta hai, aur achhi quality par limit badhti jaati hai."],
  ["Meta ka charge kitna hai?", "Meta har template message ka charge category ke hisaab se seedha aapke Meta account se leta hai. Hamara plan sirf software ka hai."],
  ["Kya chatbot aur AI Hindi samajhte hain?", "Haan, bot aur AI replies Hindi, English aur Hinglish teeno mein kaam karte hain."],
  ["Kya mera normal WhatsApp number use ho sakta hai?", "Jo number API par lagega, woh phone ke WhatsApp app mein ek saath nahi chal sakta. Isliye ek alag number lena behtar hai."],
  ["Kya main plan badal sakta hoon?", "Haan, kabhi bhi upgrade ya downgrade kar sakte ho."],
];

function SectionHead({ tag, title, sub }: { tag: string; title: React.ReactNode; sub?: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-800">{tag}</span>
      <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-slate-600">{sub}</p>}
    </div>
  );
}

export default async function Home() {
  const [user, list] = await Promise.all([
    getUser(),
    db.select().from(plans).where(eq(plans.active, true)).orderBy(asc(plans.sortOrder), asc(plans.priceMonthly)).catch(() => []),
  ]);
  const shown: ShowPlan[] = list.length ? list : SAMPLE_PLANS;
  const year = new Date().getFullYear();

  return (
    <div className="overflow-x-hidden bg-white">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" aria-label="API CRM - LAS Media Agency"><Logo /></Link>
          <nav className="hidden gap-5 text-sm text-slate-600 lg:flex">
            {nav.map(([t, h]) => <a key={h} href={h} className="hover:text-emerald-700">{t}</a>)}
          </nav>
          <div className="flex gap-2 text-sm">
            {user ? (
              <Link href={user.role === "admin" ? "/admin" : "/app"} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white">Dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="rounded-lg px-4 py-2 font-medium text-slate-700">Login</Link>
                <Link href="/signup" className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700">Get started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative bg-gradient-to-b from-emerald-50 via-white to-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,#d1fae5_1px,transparent_0)] [background-size:24px_24px] opacity-70" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-4 pb-24 pt-16 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
              <IconShield className="h-4 w-4" /> Official WhatsApp Cloud API par chalta hai
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-slate-900 md:text-5xl">
              WhatsApp par leads, sales aur support, <span className="text-emerald-600">sab AI ke saath automatic</span>
            </h1>
            <p className="mt-5 text-lg text-slate-600">
              Bulk campaigns, chatbot, AI auto-reply, lead pipeline aur automation, ek hi dashboard mein. Apna Meta WhatsApp API connect karo aur aaj se business badhao.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-700">
                Free mein shuru karo <IconArrow className="h-4 w-4" />
              </Link>
              <a href="#chatbot" className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-medium text-slate-800 hover:border-emerald-400">Demo dekho</a>
            </div>
            <ul className="mt-8 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
              {["Green tick ke liye ready", "Hindi, English, Hinglish", "Unlimited team chats", "Setup mein free help"].map((x) => (
                <li key={x} className="flex items-center gap-2"><IconCheck className="h-4 w-4 text-emerald-600" />{x}</li>
              ))}
            </ul>
          </div>
          <HeroMockup />
        </div>
      </section>

      {/* Highlights band */}
      <section className="bg-emerald-700">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 md:grid-cols-4">
          {highlights.map((h) => (
            <div key={h.k} className="flex items-center gap-3 text-white">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">{h.icon}</span>
              <div><div className="text-2xl font-bold">{h.v}</div><div className="text-sm text-emerald-100">{h.k}</div></div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24">
        <SectionHead tag="Features" title="Business badhane ke liye sab kuch, ek jagah" sub="Marketing, sales aur support teeno WhatsApp par, bina alag alag tools ke." />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.t} className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-900/5">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">{f.icon}</div>
              <h3 className="text-lg font-semibold text-slate-900">{f.t}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Meta API flow */}
      <section id="meta-api" className="scroll-mt-20 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-24">
          <SectionHead tag="Meta WhatsApp API" title="Meta API kaise kaam karti hai" sub="Aapka message official WhatsApp Cloud API se jaata hai, isliye delivery tez aur number safe rehta hai." />
          <div className="mt-14"><ApiFlow /></div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ["Normal WhatsApp", "Ek phone, ek user, broadcast par 256 limit, ban ka khatra", false],
              ["WhatsApp Business App", "Thoda behtar, par bulk aur automation nahi", false],
              ["API CRM + Cloud API", "Unlimited team, bulk campaigns, chatbot, AI aur reports", true],
            ].map(([t, d, best]) => (
              <div key={t as string} className={`rounded-2xl p-5 ${best ? "bg-emerald-600 text-white shadow-xl shadow-emerald-600/30" : "border border-slate-200 bg-white"}`}>
                <div className="flex items-center gap-2 font-semibold">{best ? <IconCheck className="h-5 w-5" /> : <span className="h-5 w-5 rounded-full border-2 border-slate-300" />}{t}</div>
                <p className={`mt-2 text-sm ${best ? "text-emerald-50" : "text-slate-500"}`}>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chatbot */}
      <section id="chatbot" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24">
        <SectionHead tag="Chatbot" title="Aapka WhatsApp chatbot, jo kabhi chhutti nahi leta" sub="Customer message karta hai, bot sawal poochta hai, lead save karta hai aur aapki team ko de deta hai." />
        <div className="mt-14"><ChatbotDemo /></div>
      </section>

      {/* Leads */}
      <section id="leads" className="scroll-mt-20 bg-gradient-to-b from-emerald-50 to-white">
        <div className="mx-auto max-w-6xl px-4 py-24">
          <SectionHead tag="Lead management" title="Hazaaron leads, ek saaf pipeline mein" sub="Meta Ads, website aur WhatsApp se aane wale har lead ka source, status aur follow-up ek jagah dikhta hai." />
          <div className="mt-14"><LeadsBoard /></div>
        </div>
      </section>

      {/* Automation */}
      <section id="automation" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24">
        <div className="grid items-center gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-800">Robot automation</span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Repeat wala kaam robot karega, aap business par dhyan do</h2>
            <p className="mt-3 text-slate-600">Ek baar rule set karo. Welcome, follow-up, reminders aur tagging din raat apne aap chalte rahenge.</p>
            <div className="mt-8 flex items-center gap-4 rounded-2xl bg-slate-900 p-5 text-white">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500"><IconBot className="h-8 w-8" /></span>
              <div>
                <div className="text-sm text-emerald-300">Robot ka example</div>
                <div className="font-medium">Jab: naya lead Meta Ad se aaye</div>
                <div className="text-sm text-slate-300">Tab: welcome bhejo → tag "Ad lead" → 1 din baad follow-up → team ko alert</div>
              </div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
            {automations.map((a) => (
              <div key={a.t} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">{a.icon}</span>
                  <h3 className="font-semibold text-slate-900">{a.t}</h3>
                  <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">ON</span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{a.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI */}
      <section id="ai" className="scroll-mt-20 bg-slate-900 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-24 lg:grid-cols-2">
          <div>
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">AI powered</span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">AI sab kuch manage karta hai</h2>
            <p className="mt-3 text-slate-300">Replies se le kar lead scoring tak, AI aapki team ka sabse tez member hai.</p>
            <div className="mt-8 space-y-5">
              {aiPoints.map(([t, d]) => (
                <div key={t} className="flex gap-4">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-white"><IconSpark className="h-4 w-4" /></span>
                  <div><div className="font-semibold">{t}</div><div className="text-sm text-slate-400">{d}</div></div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl bg-white p-6"><AiHub items={aiItems} /></div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24">
        <SectionHead tag="Shuruaat" title="4 steps mein live" />
        <div className="relative mt-14 grid gap-6 md:grid-cols-4">
          <div className="absolute left-0 right-0 top-8 hidden h-0.5 bg-emerald-100 md:block" />
          {steps.map((s, i) => (
            <div key={s.t} className="relative rounded-2xl bg-white p-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30">{s.icon}</div>
              <div className="mt-3 text-xs font-semibold text-emerald-700">Step {i + 1}</div>
              <h3 className="mt-1 font-semibold text-slate-900">{s.t}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Industries */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-24">
          <SectionHead tag="Kiske liye" title="Har business ke liye kaam ka" />
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((x) => (
              <div key={x.t} className="flex items-start gap-4 rounded-2xl bg-white p-5 shadow-sm">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">{x.icon}</span>
                <div><h3 className="font-semibold text-slate-900">{x.t}</h3><p className="mt-1 text-sm text-slate-600">{x.d}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24">
        <SectionHead tag="Pricing" title="Simple pricing, koi chhupa charge nahi" sub="Meta ka per-message charge alag se seedha aapke Meta account se lagta hai." />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {shown.map((p) => (
            <div key={p.id} className={`relative flex flex-col rounded-3xl border p-7 ${p.popular ? "border-emerald-500 bg-emerald-600 text-white shadow-2xl shadow-emerald-600/30 md:-mt-4 md:mb-4" : "border-slate-200 bg-white"}`}>
              {p.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">Most popular</span>}
              <h3 className="text-xl font-semibold">{p.name}</h3>
              {p.description && <p className={`text-sm ${p.popular ? "text-emerald-100" : "text-slate-500"}`}>{p.description}</p>}
              <div className="mt-5 text-4xl font-bold">{inr(p.priceMonthly)}<span className={`text-base font-normal ${p.popular ? "text-emerald-100" : "text-slate-500"}`}>/month</span></div>
              <div className={`text-sm ${p.popular ? "text-emerald-100" : "text-slate-500"}`}>ya {inr(p.priceYearly)}/year</div>
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                {[`${p.contactLimit.toLocaleString("en-IN")} contacts`, `${p.monthlyMessageLimit.toLocaleString("en-IN")} messages / month`, ...p.features.split("\n").filter(Boolean)].map((f) => (
                  <li key={f} className="flex items-start gap-2"><IconCheck className={`mt-0.5 h-4 w-4 shrink-0 ${p.popular ? "text-white" : "text-emerald-600"}`} />{f}</li>
                ))}
              </ul>
              <Link href="/signup" className={`mt-7 block rounded-xl py-3 text-center font-semibold ${p.popular ? "bg-white text-emerald-700 hover:bg-emerald-50" : "bg-emerald-600 text-white hover:bg-emerald-700"}`}>Choose {p.name}</Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 bg-slate-50">
        <div className="mx-auto max-w-3xl px-4 py-24">
          <SectionHead tag="FAQ" title="Aksar pooche jaane wale sawal" />
          <div className="mt-10">
            {faqs.map(([q, a]) => (
              <details key={q} className="mt-4 rounded-xl bg-white p-5 shadow-sm">
                <summary className="cursor-pointer font-medium text-slate-900">{q}</summary>
                <p className="mt-2 text-sm text-slate-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 to-emerald-800 px-8 py-14 text-center text-white">
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-16 -left-10 h-56 w-56 rounded-full bg-white/10" />
          <IconBolt className="mx-auto h-10 w-10" />
          <h2 className="mt-4 text-3xl font-bold md:text-4xl">Aaj hi apna WhatsApp business automatic karo</h2>
          <p className="mx-auto mt-3 max-w-xl text-emerald-100">Signup karo, number connect karo, aur pehla campaign aaj hi bhejo.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="rounded-lg bg-white px-6 py-3 font-semibold text-emerald-700 hover:bg-emerald-50">Get started</Link>
            <Link href="/contact" className="rounded-lg border border-white/50 px-6 py-3 font-semibold text-white hover:bg-white/10">Contact karo</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-3 max-w-sm text-sm text-slate-500">WhatsApp Business API CRM: campaigns, chatbot, leads, automation aur AI, ek jagah.</p>
          </div>
          <div className="text-sm">
            <div className="font-semibold text-slate-900">Product</div>
            <div className="mt-3 grid gap-2 text-slate-500">
              <a href="#features">Features</a><a href="#chatbot">Chatbot</a><a href="#automation">Automation</a><a href="#pricing">Pricing</a>
            </div>
          </div>
          <div className="text-sm">
            <div className="font-semibold text-slate-900">Company</div>
            <div className="mt-3 grid gap-2 text-slate-500">
              <Link href="/contact">Contact</Link><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-100 py-5 text-center text-sm text-slate-500">
          © {year} {COMPANY}. API CRM - LAS Media Agency. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
