import Link from "next/link";
import { login } from "../actions";
import { AuthForm } from "../auth-form";

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-1 text-xl font-semibold">Login</h1>
      <p className="mb-6 text-sm text-slate-500">Apne dashboard mein sign in karein</p>
      <AuthForm
        action={login}
        submit="Login"
        fields={[
          { name: "email", label: "Email", type: "email", autoComplete: "email" },
          { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
        ]}
      />
      <p className="mt-6 text-center text-sm text-slate-500">
        Account nahi hai? <Link href="/signup" className="font-medium text-emerald-700">Sign up</Link>
      </p>
    </>
  );
}
