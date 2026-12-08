import { changeAppointmentStatus } from "@/app/panel/actions";
import type { Appointment, AppointmentStatus } from "@/lib/data";
import { telUrl, whatsappUrl } from "@/lib/links";
import { formatDateShort, formatPrice, minutesToTime } from "@/lib/time";

export const STATUS_LABELS: Record<AppointmentStatus, { label: string; className: string }> = {
  pending: { label: "Onay bekliyor", className: "bg-amber-400/15 text-amber-300 border-amber-400/30" },
  confirmed: { label: "Onaylandı", className: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30" },
  completed: { label: "Tamamlandı", className: "bg-sky-400/15 text-sky-300 border-sky-400/30" },
  cancelled: { label: "İptal", className: "bg-red-400/10 text-red-300 border-red-400/30" },
  no_show: { label: "Gelmedi", className: "bg-zinc-400/10 text-zinc-300 border-zinc-400/30" },
};

/** Her durumdan geçilebilecek sonraki durumlar. */
const NEXT: Record<AppointmentStatus, Array<{ status: AppointmentStatus; label: string; primary?: boolean }>> = {
  pending: [
    { status: "confirmed", label: "Onayla", primary: true },
    { status: "cancelled", label: "Reddet" },
  ],
  confirmed: [
    { status: "completed", label: "Tamamlandı", primary: true },
    { status: "no_show", label: "Gelmedi" },
    { status: "cancelled", label: "İptal" },
  ],
  completed: [{ status: "confirmed", label: "Geri al" }],
  no_show: [{ status: "confirmed", label: "Geri al" }],
  cancelled: [{ status: "confirmed", label: "Geri yükle" }],
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const s = STATUS_LABELS[status];
  return <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${s.className}`}>{s.label}</span>;
}

export function AppointmentList({ items, showDate = true }: { items: Appointment[]; showDate?: boolean }) {
  if (items.length === 0) {
    return <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">Randevu yok.</p>;
  }
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-coal">
      {items.map((a) => (
        <li key={a.id} className="flex flex-col gap-4 p-4 sm:p-5 xl:flex-row xl:items-center">
          <div className="flex shrink-0 items-center gap-4 xl:w-44">
            <div className="text-center">
              <p className="font-display text-2xl leading-none font-semibold text-gold tabular-nums">{minutesToTime(a.start_min)}</p>
              <p className="mt-1 text-xs text-muted tabular-nums">– {minutesToTime(a.end_min)}</p>
            </div>
            {showDate && <p className="text-sm font-semibold">{formatDateShort(a.date)}</p>}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold">{a.customer_name}</p>
              <StatusBadge status={a.status} />
              {a.source === "panel" && <span className="text-xs text-muted">(panelden)</span>}
            </div>
            <p className="mt-1 text-sm text-muted">
              {a.services} · <span className="text-cream">{a.barber_name}</span> · {formatPrice(a.total_price)}
            </p>
            <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
              <a href={telUrl(a.customer_phone)} className="text-gold hover:underline">{a.customer_phone}</a>
              <a
                href={whatsappUrl(`9${a.customer_phone.replace(/\D/g, "")}`, `Merhaba ${a.customer_name}, ${formatDateShort(a.date)} ${minutesToTime(a.start_min)} randevunuz hakkında yazıyoruz.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-300 hover:underline"
              >
                WhatsApp
              </a>
              <span className="text-muted">Kod: {a.code}</span>
            </p>
            {a.note && <p className="mt-2 rounded-lg bg-graphite px-3 py-2 text-sm text-cream/80">“{a.note}”</p>}
          </div>
          <div className="flex flex-wrap gap-2">
            {NEXT[a.status].map((next) => (
              <form key={next.status} action={changeAppointmentStatus}>
                <input type="hidden" name="id" value={a.id} />
                <input type="hidden" name="status" value={next.status} />
                <button
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    next.primary ? "bg-gold text-white hover:bg-gold-soft" : "border border-line text-cream/80 hover:border-cream/40"
                  }`}
                >
                  {next.label}
                </button>
              </form>
            ))}
          </div>
        </li>
      ))}
    </ul>
  );
}
