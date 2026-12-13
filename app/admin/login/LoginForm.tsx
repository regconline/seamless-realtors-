"use client";
import { useFormState, useFormStatus } from "react-dom";
import { login } from "../actions";

function Submit() {
  const { pending } = useFormStatus();
  return <button className="btn-primary w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>;
}
export default function LoginForm() {
  const [state, action] = useFormState(login, null as null | { error?: string });
  return (
    <form action={action} className="mt-6 space-y-4">
      <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="username" className="field" /></div>
      <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required autoComplete="current-password" className="field" /></div>
      {state?.error && <p className="text-sm text-red-600" role="alert">{state.error}</p>}
      <Submit />
    </form>
  );
}
