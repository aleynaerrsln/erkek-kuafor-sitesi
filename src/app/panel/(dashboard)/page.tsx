import Link from "next/link";
import { AppointmentList } from "@/components/panel/appointment-list";
import { countAppointments, listAppointments, revenueBetween } from "@/lib/data";
import { addDays, formatDateLong, formatPrice, shopNow, weekdayOf } from "@/lib/time";

export default function DashboardPage() {
  const { date: today } = shopNow();
  const weekStart = addDays(today, -((weekdayOf(today) + 6) % 7)); // Pazartesi
  const monthStart = `${today.slice(0, 8)}01`;

  const todays = listAppointments({ from: today, to: today }).filter((a) => a.status !== "cancelled");
  const pending = listAppointments({ from: today, status: "pending" });
  const upcoming = listAppointments({ from: addDays(today, 1), to: addDays(today, 7), status: "active" });

  const stats = [
    { label: "Bugünkü randevu", value: String(todays.length) },
    { label: "Onay bekleyen", value: String(pending.length) },
    { label: "Bu hafta ciro", value: formatPrice(revenueBetween(weekStart, today)) },
    { label: "Bu ay ciro", value: formatPrice(revenueBetween(monthStart, today)) },
  ];

  return (
    <div className="space-y-12">
      <header>
        <p className="text-sm text-muted">{formatDateLong(today)}</p>
        <h1 className="mt-1 font-display text-4xl font-semibold">Genel Bakış</h1>
      </header>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">{s.label}</p>
            <p className="mt-3 font-display text-3xl font-semibold text-gold">{s.value}</p>
          </div>
        ))}
      </div>
      <p className="-mt-8 text-xs text-muted">
        Ciro, &quot;Tamamlandı&quot; olarak işaretlenen randevulardan hesaplanır. Toplam {countAppointments("completed")} tamamlanmış randevu.
      </p>

      {pending.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-2xl font-semibold">Onay bekleyenler</h2>
          <AppointmentList items={pending} />
        </section>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold">Bugün</h2>
          <Link href="/panel/randevular" className="text-sm text-gold hover:underline">Tüm randevular →</Link>
        </div>
        <AppointmentList items={todays} showDate={false} />
      </section>

      <section>
        <h2 className="mb-4 font-display text-2xl font-semibold">Önümüzdeki 7 gün</h2>
        <AppointmentList items={upcoming} />
      </section>
    </div>
  );
}
