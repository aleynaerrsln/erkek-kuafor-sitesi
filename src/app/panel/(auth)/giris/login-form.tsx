"use client";

import { useActionState } from "react";
import { login, type PanelState } from "../../actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<PanelState, FormData>(login, {});
  return (
    <form action={formAction} className="card mt-8 space-y-5 p-7">
      <div>
        <label htmlFor="password" className="label">Şifre</label>
        <input id="password" name="password" type="password" required autoFocus autoComplete="current-password" className="input" />
      </div>
      {state.error && <p role="alert" className="text-sm text-red-300">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-gold w-full">
        {pending ? "Giriş yapılıyor..." : "Giriş Yap"}
      </button>
    </form>
  );
}
