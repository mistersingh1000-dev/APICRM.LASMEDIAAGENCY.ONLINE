import Link from "next/link";
import { BRAND } from "@/lib/config";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-100">
        <div className="mx-auto max-w-3xl px-4 py-4"><Link href="/" className="text-xl font-bold text-emerald-700">{BRAND}</Link></div>
      </header>
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-10 text-sm leading-6 text-slate-700 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-slate-900 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-slate-900">
        {children}
      </main>
    </div>
  );
}
