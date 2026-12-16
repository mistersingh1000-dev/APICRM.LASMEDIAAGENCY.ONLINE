import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db, plans } from "@/db";
import { COMPANY } from "@/lib/config";
import { Logo } from "@/components/logo";
import { getUser } from "@/lib/auth";
import { inr } from "@/components/ui";

export const dynamic = "force-dynamic";

const features = [
  { t: "Bulk campaigns", d: "Approved template chuno, audience tag chuno aur hazaaron customers ko ek click mein message bhejo. Schedule bhi kar sakte ho." },
  { t: "Official Cloud API", d: "Seedha Meta ki WhatsApp Cloud API. Aapka number, aapka data, ban ka risk kam." },
  { t: "Live delivery reports", d: "Har message ka status dekho: sent, delivered, read ya failed, aur fail hone ki wajah bhi." },
  { t: "Contacts aur tags", d: "CSV se contacts import karo, tags lagao aur sahi logon ko sahi offer bhejo." },
  { t: "Team inbox", d: "Customer ka reply aate hi inbox mein dikhega. 24 ghante ki window mein seedha jawab do." },
  { t: "Template manager", d: "Dashboard se hi naya template banao, Meta ko approval ke liye bhejo aur status track karo." },
];

const steps = [
  "Account banao aur plan chuno",
  "Apna WhatsApp Cloud API number connect karo",
  "Contacts import karo",
  "Campaign launch karo aur report dekho",
];

export default async function Home() {
  const [user, list] = await Promise.all([
    getUser(),
    db.select().from(plans).where(eq(plans.active, true)).orderBy(asc(plans.sortOrder), asc(plans.priceMonthly)).catch(() => []),
  ]);
  const year = new Date().getFullYear();

  return (
    <div className="bg-white">
      <header className="sticky top-0 z-10 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" aria-label="API CRM - LAS Media Agency"><Logo /></Link>
          <nav className="hidden gap-6 text-sm text-slate-600 md:flex">
            <a href="#features">Features</a><a href="#how">How it works</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a>
          </nav>
          <div className="flex gap-2 text-sm">
            {user ? (
              <Link href={user.role === "admin" ? "/admin" : "/app"} className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white">Dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="rounded-lg px-4 py-2 font-medium text-slate-700">Login</Link>
                <Link href="/signup" className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white">Get started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-b from-emerald-50 to-white">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">Official WhatsApp Cloud API par chalta hai</span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 md:text-6xl">
            WhatsApp par apne customers tak <span className="text-emerald-600">seedha pahunchiye</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            Bulk campaigns, contacts, templates aur customer replies, sab ek simple dashboard mein. Apna Meta WhatsApp API connect karo aur aaj se shuru karo.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/signup" className="rounded-lg bg-emerald-600 px-6 py-3 font-medium text-white hover:bg-emerald-700">Start now</Link>
            <a href="#pricing" className="rounded-lg border border-slate-300 px-6 py-3 font-medium text-slate-800">See pricing</a>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-center text-3xl font-bold">Business badhane ke liye sab kuch</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.t} className="rounded-2xl border border-slate-200 p-6">
              <div className="mb-3 h-10 w-10 rounded-xl bg-emerald-100" />
              <h3 className="text-lg font-semibold">{f.t}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="how" className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="text-center text-3xl font-bold">4 steps mein shuru</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s} className="rounded-2xl bg-white p-6 shadow-sm">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 font-bold text-white">{i + 1}</div>
                <p className="mt-4 font-medium">{s}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="text-center text-3xl font-bold">Simple pricing</h2>
        <p className="mt-2 text-center text-slate-600">Meta ka per-message charge alag se seedha aapke Meta account se lagta hai.</p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {list.length === 0 && <p className="col-span-3 text-center text-slate-500">Plans jaldi aa rahe hain.</p>}
          {list.map((p) => (
            <div key={p.id} className={`rounded-2xl border p-6 ${p.popular ? "border-emerald-500 shadow-lg" : "border-slate-200"}`}>
              {p.popular && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">Most popular</span>}
              <h3 className="mt-2 text-xl font-semibold">{p.name}</h3>
              {p.description && <p className="text-sm text-slate-500">{p.description}</p>}
              <div className="mt-4 text-4xl font-bold">{inr(p.priceMonthly)}<span className="text-base font-normal text-slate-500">/month</span></div>
              <div className="text-sm text-slate-500">ya {inr(p.priceYearly)}/year</div>
              <ul className="mt-6 space-y-2 text-sm">
                <li>✓ {p.contactLimit.toLocaleString("en-IN")} contacts</li>
                <li>✓ {p.monthlyMessageLimit.toLocaleString("en-IN")} messages / month</li>
                {p.features.split("\n").filter(Boolean).map((f) => <li key={f}>✓ {f}</li>)}
              </ul>
              <Link href="/signup" className="mt-6 block rounded-lg bg-emerald-600 py-2 text-center font-medium text-white">Choose {p.name}</Link>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className="bg-slate-50">
        <div className="mx-auto max-w-3xl px-4 py-20">
          <h2 className="text-center text-3xl font-bold">FAQ</h2>
          {[
            ["Kya mujhe apna WhatsApp Business API chahiye?", "Haan. Aap Meta (developers.facebook.com) par apna WhatsApp Cloud API number banate ho aur yahan connect karte ho. Setup mein hum help karte hain."],
            ["Business verification zaroori hai?", "Shuru karne ke liye nahi. Bina verification ke Meta 24 ghante mein 250 alag customers tak messages allow karta hai, aur achhi quality par limit badhti jaati hai."],
            ["Meta ka charge kitna hai?", "Meta har template message ka charge category ke hisaab se seedha aapke Meta account se leta hai. Hamara plan sirf software ka hai."],
            ["Kya main plan badal sakta hoon?", "Haan, kabhi bhi naya plan le sakte ho."],
          ].map(([q, a]) => (
            <details key={q} className="mt-4 rounded-xl bg-white p-5 shadow-sm">
              <summary className="cursor-pointer font-medium">{q}</summary>
              <p className="mt-2 text-sm text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500">
          <span>© {year} {COMPANY}. API CRM - LAS Media Agency. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
