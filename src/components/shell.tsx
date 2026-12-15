import Link from "next/link";
import { BRAND } from "@/lib/config";
import { logout } from "@/app/(auth)/actions";
import type { User } from "@/db";

export function Shell({
  user,
  nav,
  children,
  area,
}: {
  user: User;
  nav: Array<{ href: string; label: string }>;
  children: React.ReactNode;
  area: "app" | "admin";
}) {
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        <Link href="/" className="px-5 py-5 text-lg font-bold text-emerald-700">
          {BRAND}
          {area === "admin" && <span className="ml-2 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-white">ADMIN</span>}
        </Link>
        <nav className="flex-1 space-y-0.5 px-3">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-800">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-slate-200 p-4 text-sm">
          {user.role === "admin" && (
            <Link href={area === "admin" ? "/app" : "/admin"} className="mb-2 block text-emerald-700">
              {area === "admin" ? "→ User dashboard" : "→ Admin panel"}
            </Link>
          )}
          <div className="truncate font-medium">{user.name}</div>
          <div className="truncate text-xs text-slate-500">{user.email}</div>
          <form action={logout}>
            <button className="mt-2 text-xs text-red-600 hover:underline">Logout</button>
          </form>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 overflow-x-auto border-b border-slate-200 bg-white px-4 py-3 md:hidden">
          <span className="font-bold text-emerald-700">{BRAND}</span>
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap text-sm text-slate-600">{n.label}</Link>
          ))}
          <form action={logout}><button className="whitespace-nowrap text-sm text-red-600">Logout</button></form>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
