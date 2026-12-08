import { createPanelAppointment } from "@/app/panel/actions";
import { ActionForm } from "@/components/panel/action-form";
import { AppointmentList, STATUS_LABELS } from "@/components/panel/appointment-list";
import { listAppointments, listBarbers, listServices, type AppointmentStatus } from "@/lib/data";
import { addDays, formatDuration, formatPrice, isValidDateString, shopNow } from "@/lib/time";

export default async function AppointmentsPage({ searchParams }: PageProps<"/panel/randevular">) {
  const params = await searchParams;
  const today = shopNow().date;
  const from = typeof params.from === "string" && isValidDateString(params.from) ? params.from : today;
  const to = typeof params.to === "string" && isValidDateString(params.to) ? params.to : addDays(from, 14);
  const status = typeof params.status === "string" && params.status in STATUS_LABELS ? (params.status as AppointmentStatus) : undefined;
  const barberId = Number(params.barber) || undefined;

  const barbers = listBarbers({ includeInactive: true });
  const services = listServices();
  const items = listAppointments({ from, to, status, barberId });

  return (
    <div className="space-y-10">
      <h1 className="font-display text-4xl font-semibold">Randevular</h1>

      <form className="card grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-5" method="get">
        <div>
          <label className="label" htmlFor="from">Başlangıç</label>
          <input className="input" type="date" id="from" name="from" defaultValue={from} />
        </div>
        <div>
          <label className="label" htmlFor="to">Bitiş</label>
          <input className="input" type="date" id="to" name="to" defaultValue={to} />
        </div>
        <div>
          <label className="label" htmlFor="status">Durum</label>
          <select className="input" id="status" name="status" defaultValue={status ?? ""}>
            <option value="">Tümü</option>
            {Object.entries(STATUS_LABELS).map(([key, s]) => (
              <option key={key} value={key}>{s.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="barber">Berber</label>
          <select className="input" id="barber" name="barber" defaultValue={barberId ?? ""}>
            <option value="">Tümü</option>
            {barbers.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <button className="btn-gold w-full !py-3">Filtrele</button>
        </div>
      </form>

      <section>
        <p className="mb-4 text-sm text-muted">{items.length} randevu bulundu.</p>
        <AppointmentList items={items} />
      </section>

      <section>
        <h2 className="font-display text-2xl font-semibold">Telefonla gelen randevuyu ekle</h2>
        <p className="mt-1 text-sm text-muted">Bu randevu doğrudan onaylı olarak kaydedilir ve o saat sitede dolu görünür.</p>
        <ActionForm action={createPanelAppointment} submitLabel="Randevu Ekle" resetOnSuccess className="card mt-5 p-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div>
              <label className="label" htmlFor="n-name">Müşteri adı</label>
              <input className="input" id="n-name" name="name" required />
            </div>
            <div>
              <label className="label" htmlFor="n-phone">Telefon</label>
              <input className="input" id="n-phone" name="phone" type="tel" required placeholder="05xx xxx xx xx" />
            </div>
            <div>
              <label className="label" htmlFor="n-barber">Berber</label>
              <select className="input" id="n-barber" name="barberId" required>
                {barbers.filter((b) => b.is_active).map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="n-date">Tarih</label>
                <input className="input" id="n-date" name="date" type="date" required min={today} defaultValue={today} />
              </div>
              <div>
                <label className="label" htmlFor="n-time">Saat</label>
                <input className="input" id="n-time" name="time" type="time" step={900} required />
              </div>
            </div>
          </div>
          <fieldset className="mt-5">
            <legend className="label">Hizmetler</legend>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {services.map((s) => (
                <label key={s.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-graphite px-3 py-2.5 text-sm has-[:checked]:border-gold">
                  <input type="checkbox" name="serviceIds" value={s.id} className="accent-[#c9a35b]" />
                  <span className="flex-1">{s.name}</span>
                  <span className="text-xs text-muted">{formatDuration(s.duration_min)} · {formatPrice(s.price)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-4">
            <label className="label" htmlFor="n-note">Not</label>
            <input className="input" id="n-note" name="note" />
          </div>
        </ActionForm>
      </section>
    </div>
  );
}
