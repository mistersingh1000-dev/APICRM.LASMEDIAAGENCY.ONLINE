import { BRAND, COMPANY } from "@/lib/config";

export const metadata = { title: "Terms of Service" };

export default function Terms() {
  return (
    <>
      <h1>Terms of Service</h1>
      <p>{BRAND} is a product of {COMPANY}. By using {BRAND} you agree to these terms.</p>
      <h2>Use of WhatsApp</h2>
      <p>You must follow the WhatsApp Business Messaging Policy and Commerce Policy. Only message people who have given you permission (opt-in). We may suspend accounts that send spam or receive repeated complaints.</p>
      <h2>Meta charges</h2>
      <p>Conversation and message fees charged by Meta are billed by Meta directly to your WhatsApp Business account and are not part of our plan price.</p>
      <h2>Plans and payments</h2>
      <p>Plans are prepaid for the selected period and give access to the limits shown on the pricing page. Payments are processed by Razorpay.</p>
      <h2>Liability</h2>
      <p>The service is provided as is. We are not responsible for message blocks, number bans or limits applied by Meta.</p>
    </>
  );
}
