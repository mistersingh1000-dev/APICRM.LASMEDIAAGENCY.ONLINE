import { requireAdmin } from "@/lib/auth";
import { Shell } from "@/components/shell";

export const dynamic = "force-dynamic";

const nav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/channels", label: "WhatsApp numbers" },
  { href: "/admin/plans", label: "Plans" },
  { href: "/admin/payments", label: "Payments" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return <Shell user={user} nav={nav} area="admin">{children}</Shell>;
}
