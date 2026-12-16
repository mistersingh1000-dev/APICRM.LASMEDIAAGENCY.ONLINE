import { BRAND, COMPANY } from "@/lib/config";

export const metadata = { title: "Privacy Policy" };

export default function Privacy() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@lasmediaagency.online";
  return (
    <>
      <h1>Privacy Policy</h1>
      <p>This policy explains how {BRAND}, a product of {COMPANY} (&quot;we&quot;), collects and uses information when you use our WhatsApp messaging dashboard.</p>
      <h2>Information we collect</h2>
      <p>Account details (name, email, phone), the WhatsApp Business API credentials you connect, contacts you upload, message templates, and message delivery data received from Meta.</p>
      <h2>How we use it</h2>
      <p>Only to provide the service: sending the messages you schedule, showing delivery reports and replies, billing, and support. We do not sell your data or your contacts&apos; data.</p>
      <h2>Storage and security</h2>
      <p>Data is stored in an encrypted cloud database. API access tokens are encrypted at rest. Access is limited to you and authorised administrators.</p>
      <h2>Third parties</h2>
      <p>Meta Platforms (WhatsApp Cloud API) to deliver messages, and Razorpay to process payments.</p>
      <h2>Your rights</h2>
      <p>You can export or delete your contacts at any time, and request deletion of your account by writing to {email}.</p>
      <h2>Contact</h2>
      <p>{email}</p>
    </>
  );
}
