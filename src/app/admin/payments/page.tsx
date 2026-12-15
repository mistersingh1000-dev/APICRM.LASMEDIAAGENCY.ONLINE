import { desc, eq } from "drizzle-orm";
import { db, payments, users, plans } from "@/db";
import { Card, PageHeader, Table, Badge, statusTone, inr, fmtDate } from "@/components/ui";

export default async function AdminPayments() {
  const rows = await db
    .select({ p: payments, email: users.email, plan: plans.name })
    .from(payments)
    .leftJoin(users, eq(users.id, payments.userId))
    .leftJoin(plans, eq(plans.id, payments.planId))
    .orderBy(desc(payments.createdAt))
    .limit(300);
  return (
    <>
      <PageHeader title="Payments" />
      <Card>
        <Table head={["Date", "User", "Plan", "Amount", "Razorpay", "Status"]}>
          {rows.map(({ p, email, plan }) => (
            <tr key={p.id}>
              <td className="px-3 py-2">{fmtDate(p.createdAt)}</td>
              <td className="px-3 py-2">{email}</td>
              <td className="px-3 py-2">{plan} ({p.period})</td>
              <td className="px-3 py-2">{inr(p.amount)}</td>
              <td className="px-3 py-2 font-mono text-xs">{p.razorpayPaymentId ?? p.razorpayOrderId}</td>
              <td className="px-3 py-2"><Badge tone={statusTone(p.status)}>{p.status}</Badge></td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
