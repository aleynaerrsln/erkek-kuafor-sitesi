import { createTimeOff, removeBarber, removeTimeOff, upsertBarber } from "@/app/panel/actions";
import { ActionForm } from "@/components/panel/action-form";
import { ConfirmButton } from "@/components/panel/confirm-button";
import { getWorkingHours, listBarbers, listTimeOff, type Barber, type WorkingHours } from "@/lib/data";
import { formatDateLong, minutesToTime, shopNow, WEEKDAY_NAMES } from "@/lib/time";

const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Pazartesi'den başla

function BarberFields({ barber, hours }: { barber?: Barber; hours: WorkingHours[] }) {
  const key = barber?.id ?? "new";
  return (
    <>
      {barber && <input type="hidden" name="id" value={barber.id} />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <label className="label" htmlFor={`bn-${key}`}>Ad</label>
          <input className="input" id={`bn-${key}`} name="name" required defaultValue={barber?.name} />
        </div>
        <div>
          <label className="label" htmlFor={`bt-${key}`}>Unvan</label>
          <input className="input" id={`bt-${key}`} name="title" defaultValue={barber?.title} placeholder="Örn. Fade Uzmanı" />
        </div>
        <div>
          <label className="label" htmlFor={`bi-${key}`}>Instagram kullanıcı adı</label>
          <input className="input" id={`bi-${key}`} name="instagram" defaultValue={barber?.instagram} placeholder="kullaniciadi" />
        </div>
        <div>
          <label className="label" htmlFor={`bo-${key}`}>Sıra</label>
          <input className="input" id={`bo-${key}`} name="sort_order" type="number" defaultValue={barber?.sort_order ?? 0} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor={`bp-${key}`}>Fotoğraf adresi (https://...)</label>
          <input className="input" id={`bp-${key}`} name="photo_url" defaultValue={barber?.photo_url} />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor={`bb-${key}`}>Kısa tanıtım</label>
          <input className="input" id={`bb-${key}`} name="bio" defaultValue={barber?.bio} />
        </div>
      </div>
      <label className="mt-4 flex items-center gap-3 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={barber ? barber.is_active === 1 : true} className="size-4 accent-[#c9a35b]" />
        Aktif (sitede görünür ve randevu alır)
      </label>

      <fieldset className="mt-6">
        <legend className="label">Haftalık çalışma saatleri</legend>
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {DAY_ORDER.map((weekday) => {
            const h = hours.find((x) => x.weekday === weekday);
            const defaults = barber ? h : weekday !== 0 ? { start_min: 540, end_min: 1260 } : undefined;
            return (
              <div key={weekday} className="rounded-xl border border-line bg-graphite p-3 has-[:checked]:border-gold/50">
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" name={`day_${weekday}`} defaultChecked={Boolean(defaults)} className="accent-[#c9a35b]" />
                  {WEEKDAY_NAMES[weekday]}
                </label>
                <div className="mt-2 flex items-center gap-2">
                  <input type="time" name={`start_${weekday}`} step={900} defaultValue={minutesToTime(defaults?.start_min ?? 540)} className="input !px-2 !py-1.5 text-sm" aria-label={`${WEEKDAY_NAMES[weekday]} başlangıç`} />
                  <span className="text-muted">–</span>
                  <input type="time" name={`end_${weekday}`} step={900} defaultValue={minutesToTime(defaults?.end_min ?? 1260)} className="input !px-2 !py-1.5 text-sm" aria-label={`${WEEKDAY_NAMES[weekday]} bitiş`} />
                </div>
              </div>
            );
          })}
        </div>
      </fieldset>
    </>
  );
}

export default function TeamAdminPage() {
  const barbers = listBarbers({ includeInactive: true });
  const today = shopNow().date;
  const timeOff = listTimeOff(today);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-display text-4xl font-semibold">Ekip & Çalışma Saatleri</h1>
        <p className="mt-2 text-sm text-muted">Çalışma saatleri, sitede gösterilen boş randevu saatlerini belirler.</p>
      </header>

      {barbers.map((barber) => (
        <section key={barber.id} className={`card p-6 ${barber.is_active ? "" : "opacity-70"}`}>
          <h2 className="mb-5 font-display text-2xl font-semibold">
            {barber.name} {!barber.is_active && <span className="text-sm text-muted">(pasif)</span>}
          </h2>
          <ActionForm action={upsertBarber}>
            <BarberFields barber={barber} hours={getWorkingHours(barber.id)} />
          </ActionForm>
          <form action={removeBarber} className="mt-3 flex items-center justify-end gap-3">
            <input type="hidden" name="id" value={barber.id} />
            <span className="text-xs text-muted">Geçmiş randevusu olan berber silinmez, pasife alınır.</span>
            <ConfirmButton label="Kaldır" />
          </form>
        </section>
      ))}

      <section className="card border-gold/40 p-6">
        <h2 className="mb-5 font-display text-2xl font-semibold">Yeni berber ekle</h2>
        <ActionForm action={upsertBarber} submitLabel="Ekle" resetOnSuccess>
          <BarberFields hours={[]} />
        </ActionForm>
      </section>

      <section className="card p-6">
        <h2 className="font-display text-2xl font-semibold">İzin / kapalı günler</h2>
        <p className="mt-1 text-sm text-muted">Eklenen günde o berber için online randevu alınamaz.</p>
        <ActionForm action={createTimeOff} submitLabel="İzin Ekle" resetOnSuccess className="mt-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="to-barber">Berber</label>
              <select className="input" id="to-barber" name="barberId">
                {barbers.filter((b) => b.is_active).map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="to-date">Tarih</label>
              <input className="input" id="to-date" type="date" name="date" min={today} required />
            </div>
            <div>
              <label className="label" htmlFor="to-note">Not</label>
              <input className="input" id="to-note" name="note" placeholder="Örn. yıllık izin" />
            </div>
          </div>
        </ActionForm>
        {timeOff.length > 0 && (
          <ul className="mt-6 divide-y divide-line rounded-xl border border-line">
            {timeOff.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                <span>
                  <span className="font-semibold">{t.barber_name}</span> · {formatDateLong(t.date)}
                  {t.note && <span className="text-muted"> · {t.note}</span>}
                </span>
                <form action={removeTimeOff}>
                  <input type="hidden" name="id" value={t.id} />
                  <button className="text-xs text-red-300 hover:underline">Kaldır</button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
