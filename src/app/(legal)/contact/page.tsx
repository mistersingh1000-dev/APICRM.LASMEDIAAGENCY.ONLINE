export const metadata = { title: "Contact" };

export default function Contact() {
  const email = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@lasmediaagency.online";
  const phone = process.env.NEXT_PUBLIC_SUPPORT_PHONE;
  return (
    <>
      <h1>Contact us</h1>
      <p>Email: <a className="text-emerald-700" href={`mailto:${email}`}>{email}</a></p>
      {phone && <p>WhatsApp: <a className="text-emerald-700" href={`https://wa.me/${phone.replace(/\D/g, "")}`}>{phone}</a></p>}
    </>
  );
}
