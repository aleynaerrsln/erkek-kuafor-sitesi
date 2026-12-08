"use client";

import { useState } from "react";

/** Silme gibi geri alınamaz işlemler için iki tıklamalı onay butonu (tarayıcı uyarı penceresi açmaz). */
export function ConfirmButton({ label, confirmLabel = "Emin misiniz?", className = "" }: { label: string; confirmLabel?: string; className?: string }) {
  const [armed, setArmed] = useState(false);
  return armed ? (
    <span className="inline-flex gap-2">
      <button type="submit" className={`rounded-full bg-red-500/90 px-4 py-1.5 text-xs font-bold text-white ${className}`}>
        {confirmLabel}
      </button>
      <button type="button" onClick={() => setArmed(false)} className="rounded-full border border-line px-4 py-1.5 text-xs">
        Vazgeç
      </button>
    </span>
  ) : (
    <button
      type="button"
      onClick={() => setArmed(true)}
      className={`rounded-full border border-red-500/40 px-4 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/10 ${className}`}
    >
      {label}
    </button>
  );
}
