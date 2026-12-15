import Link from "next/link";
import { signup } from "../actions";
import { AuthForm } from "../auth-form";

export default function SignupPage() {
  return (
    <>
      <h1 className="mb-1 text-xl font-semibold">Account banayein</h1>
      <p className="mb-6 text-sm text-slate-500">Apna WhatsApp API connect karein aur campaigns bhejna shuru karein</p>
      <AuthForm
        action={signup}
        submit="Create account"
        fields={[
          { name: "name", label: "Full name", autoComplete: "name" },
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "phone", label: "Mobile number (optional)", type: "tel", required: false, autoComplete: "tel" },
          { name: "password", label: "Password", type: "password", autoComplete: "new-password" },
          { name: "confirm", label: "Confirm password", type: "password", autoComplete: "new-password" },
        ]}
      />
      <p className="mt-6 text-center text-sm text-slate-500">
        Pehle se account hai? <Link href="/login" className="font-medium text-emerald-700">Login</Link>
      </p>
    </>
  );
}
