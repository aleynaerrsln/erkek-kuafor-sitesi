"use client";

import { useActionState } from "react";
import { cancelAppointment, type FormState } from "../actions";

export function CancelForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(cancelAppointment, {});

  if (state.success) {
    return <p className="card mt-10 p-8 text-center text-lg">{state.success}</p>;
  }

  return (
    <form action={formAction} className="card mt-10 space-y-5 p-8">
      <div>
        <label htmlFor="code" className="label">Randevu Kodu</label>
        <input id="code" name="code" required maxLength={6} className="input font-semibold tracking-[0.3em] uppercase" placeholder="ABC123" />
      </div>
      <div>
        <label htmlFor="phone" className="label">Telefon</label>
        <input id="phone" name="phone" type="tel" required className="input" placeholder="05xx xxx xx xx" />
      </div>
      {state.error && (
        <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-gold w-full">
        {pending ? "İşleniyor..." : "Randevuyu İptal Et"}
      </button>
    </form>
  );
}
