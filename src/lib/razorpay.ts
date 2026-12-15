import { createHmac, timingSafeEqual } from "crypto";

function creds() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new Error("Razorpay keys are not configured");
  return { keyId, keySecret };
}

export function razorpayConfigured() {
  return !!process.env.RAZORPAY_KEY_ID && !!process.env.RAZORPAY_KEY_SECRET;
}

export async function createOrder(amountInr: number, receipt: string) {
  const { keyId, keySecret } = creds();
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amount: amountInr * 100, currency: "INR", receipt }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.description || "Could not create Razorpay order");
  return json as { id: string; amount: number; currency: string };
}

export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const { keySecret } = creds();
  const expected = createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature || "");
  return a.length === b.length && timingSafeEqual(a, b);
}

export function publicKeyId() {
  return process.env.RAZORPAY_KEY_ID || "";
}
