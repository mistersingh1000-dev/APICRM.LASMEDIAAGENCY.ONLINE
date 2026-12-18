import { requireUser } from "@/lib/auth";
import { Shell } from "@/components/shell";

export const dynamic = "force-dynamic";

const nav = [
  { href: "/app", label: "Dashboard" },
  { href: "/app/whatsapp", label: "WhatsApp Setup" },
  { href: "/app/contacts", label: "Contacts" },
  { href: "/app/templates", label: "Templates" },
  { href: "/app/campaigns", label: "Campaigns" },
  { href: "/app/inbox", label: "Inbox" },
  { href: "/app/leads", label: "Leads" },
  { href: "/app/chatbot", label: "Chatbot" },
  { href: "/app/automation", label: "AI & Automation" },
  { href: "/app/billing", label: "Plan & Billing" },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <Shell user={user} nav={nav} area="app">{children}</Shell>;
}
