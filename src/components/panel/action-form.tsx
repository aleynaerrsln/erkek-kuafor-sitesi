"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import type { PanelState } from "@/app/panel/actions";

/** Sunucu işlemine bağlı form; başarı/hata mesajını altında gösterir. */
export function ActionForm({
  action,
  children,
  submitLabel = "Kaydet",
  className = "",
  resetOnSuccess = false,
}: {
  action: (prev: PanelState, formData: FormData) => Promise<PanelState>;
  children: ReactNode;
  submitLabel?: string;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success && resetOnSuccess) formRef.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form ref={formRef} action={formAction} className={className}>
      {children}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="btn-gold !px-6 !py-2.5">
          {pending ? "Kaydediliyor..." : submitLabel}
        </button>
        {state.error && <p role="alert" className="text-sm text-red-300">{state.error}</p>}
        {state.success && <p className="text-sm text-emerald-300">{state.success}</p>}
      </div>
    </form>
  );
}
