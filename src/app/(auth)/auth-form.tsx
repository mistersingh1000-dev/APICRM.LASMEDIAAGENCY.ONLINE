"use client";

import { useActionState } from "react";
import type { FormState } from "./actions";
import { Button, Input } from "@/components/ui";

type Field = { name: string; label: string; type?: string; required?: boolean; autoComplete?: string };

export function AuthForm({
  action,
  fields,
  submit,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  fields: Field[];
  submit: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</div>
      )}
      {fields.map((f) => (
        <Input key={f.name} name={f.name} label={f.label} type={f.type ?? "text"} required={f.required ?? true} autoComplete={f.autoComplete} />
      ))}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Please wait..." : submit}
      </Button>
    </form>
  );
}
