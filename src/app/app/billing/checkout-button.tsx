"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
  }
}

function loadScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function CheckoutButton({ planId, period, label, brand, email, name }: {
  planId: string; period: "monthly" | "yearly"; label: string; brand: string; email: string; name: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function pay() {
    setBusy(true);
    setError("");
    try {
      if (!(await loadScript())) throw new Error("Razorpay load nahi hua");
      const res = await fetch("/api/billing/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, period }),
      });
      const order = await res.json();
      if (!res.ok) throw new Error(order.error || "Order fail");
      const rzp = new window.Razorpay!({
        key: order.keyId,
        amount: order.amount,
        currency: "INR",
        name: brand,
        description: order.description,
        order_id: order.orderId,
        prefill: { email, name },
        theme: { color: "#059669" },
        handler: async (r: Record<string, string>) => {
          const v = await fetch("/api/billing/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(r),
          });
          if (v.ok) router.push("/app/billing?ok=" + encodeURIComponent("Payment ho gaya, plan active hai"));
          else setError("Payment verify nahi hua. Support se baat karein.");
          router.refresh();
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.open();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div>
      <button onClick={pay} disabled={busy}
        className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50">
        {busy ? "Please wait..." : label}
      </button>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
