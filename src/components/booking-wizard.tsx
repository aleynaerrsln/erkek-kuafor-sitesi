"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { bookAppointment, type FormState } from "@/app/(site)/randevu/actions";
import {
  addDays,
  formatDateLong,
  formatDuration,
  formatPrice,
  minutesToTime,
  weekdayOf,
} from "@/lib/time";
import { IconArrowRight, IconCalendar, IconCheck, IconClock, IconScissors, IconUser } from "./icons";

type ServiceOption = { id: number; name: string; category: string; duration_min: number; price: number };
type BarberOption = { id: number; name: string; title: string; photo_url: string };

type Props = {
  services: ServiceOption[];
  barbers: BarberOption[];
  workingDays: Array<{ barberId: number; weekday: number }>;
  today: string;
  lastDate: string;
  initialServiceId: number | null;
  initialBarberId: number | null;
  phone: string;
};

const STEPS = ["Hizmet", "Berber", "Tarih & Saat", "Bilgiler"];
const WEEKDAYS_SHORT = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
const MONTHS_SHORT = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

export function BookingWizard(props: Props) {
  const { services, barbers, workingDays, today, lastDate, phone } = props;

  const [step, setStep] = useState(props.initialServiceId ? (props.initialBarberId ? 3 : 2) : 1);
  const [selected, setSelected] = useState<number[]>(
    props.initialServiceId && services.some((s) => s.id === props.initialServiceId) ? [props.initialServiceId] : [],
  );
  const [barber, setBarber] = useState<number | "any" | null>(props.initialBarberId);
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<number | null>(null);
  const [slots, setSlots] = useState<number[] | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [state, formAction, pending] = useActionState<FormState, FormData>(bookAppointment, {});
  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // Adım değişince sihirbazın başına kaydır (uzun listelerde kullanıcı aşağıda kalmasın).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const top = topRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollTo({ top: window.scrollY + top - 100, behavior: "smooth" });
  }, [step]);

  const chosen = services.filter((s) => selected.includes(s.id));
  const totalDuration = chosen.reduce((sum, s) => sum + s.duration_min, 0);
  const totalPrice = chosen.reduce((sum, s) => sum + s.price, 0);
  const barberInfo = typeof barber === "number" ? barbers.find((b) => b.id === barber) : null;

  const categories = useMemo(() => [...new Set(services.map((s) => s.category))], [services]);

  const dates = useMemo(() => {
    const list: string[] = [];
    for (let d = today; d <= lastDate; d = addDays(d, 1)) list.push(d);
    return list;
  }, [today, lastDate]);

  const worksOn = (weekday: number) =>
    workingDays.some((w) => w.weekday === weekday && (barber === "any" || w.barberId === barber));

  // Seçili gün için boş saatleri sunucudan çek.
  useEffect(() => {
    if (step !== 3 || !date || barber === null || selected.length === 0) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ date, barber: String(barber), services: selected.join(",") });
    fetch(`/api/slots?${query}`, { signal: controller.signal, cache: "no-store" })
      .then((res) => res.json())
      .then((data: { slots: number[] }) => setSlots(data.slots))
      .catch((error) => {
        if (error.name !== "AbortError") setSlots([]);
      });
    return () => controller.abort();
  }, [step, date, barber, selected, refreshKey]);

  // Sunucu hata dönerse (ör. "saat az önce doldu") saat listesini yenile.
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.error) {
      setSlots(null);
      setRefreshKey((k) => k + 1);
    }
  }

  function toggleService(id: number) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setSlot(null);
    setSlots(null);
  }

  function chooseBarber(value: number | "any") {
    setBarber(value);
    setDate(null);
    setSlot(null);
    setSlots(null);
    setStep(3);
  }

  function chooseDate(value: string) {
    setDate(value);
    setSlot(null);
    setSlots(null);
  }

  const canGoTo = (target: number) =>
    target === 1 ||
    (target === 2 && selected.length > 0) ||
    (target === 3 && selected.length > 0 && barber !== null) ||
    (target === 4 && selected.length > 0 && barber !== null && date !== null && slot !== null);

  const grouped = slots
    ? [
        { label: "Sabah", items: slots.filter((s) => s < 12 * 60) },
        { label: "Öğleden sonra", items: slots.filter((s) => s >= 12 * 60 && s < 17 * 60) },
        { label: "Akşam", items: slots.filter((s) => s >= 17 * 60) },
      ].filter((g) => g.items.length > 0)
    : [];

  return (
    <div ref={topRef} className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0">
        {/* Adım göstergesi */}
        <ol className="mb-8 grid grid-cols-4 gap-2">
          {STEPS.map((label, index) => {
            const n = index + 1;
            const done = n < step;
            const active = n === step;
            return (
              <li key={label}>
                <button
                  type="button"
                  disabled={!canGoTo(n)}
                  onClick={() => setStep(n)}
                  className="group w-full text-left disabled:cursor-not-allowed"
                >
                  <span className={`block h-1 rounded-full transition ${done || active ? "bg-gold" : "bg-line"}`} />
                  <span
                    className={`mt-3 flex items-center gap-2 text-xs font-semibold tracking-wider uppercase ${
                      active ? "text-gold" : done ? "text-cream" : "text-muted"
                    }`}
                  >
                    <span className="hidden sm:inline">{n}.</span> {label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="card p-5 sm:p-8">
          {/* ---------- 1. HİZMET ---------- */}
          {step === 1 && (
            <div>
              <h2 className="font-display text-3xl font-semibold">Hangi hizmeti istersiniz?</h2>
              <p className="mt-2 text-sm text-muted">Birden fazla hizmet seçebilirsiniz.</p>
              <div className="mt-8 space-y-8">
                {categories.map((category) => (
                  <div key={category}>
                    <h3 className="mb-3 text-xs font-semibold tracking-[0.25em] text-gold uppercase">{category}</h3>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {services
                        .filter((s) => s.category === category)
                        .map((service) => {
                          const on = selected.includes(service.id);
                          return (
                            <button
                              key={service.id}
                              type="button"
                              onClick={() => toggleService(service.id)}
                              aria-pressed={on}
                              className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${
                                on ? "border-gold bg-gold/10" : "border-line bg-graphite hover:border-cream/30"
                              }`}
                            >
                              <span
                                className={`grid size-6 shrink-0 place-items-center rounded-md border transition ${
                                  on ? "border-gold bg-gold text-white" : "border-line"
                                }`}
                              >
                                {on && <IconCheck className="size-4" />}
                              </span>
                              <span className="flex-1">
                                <span className="block font-semibold">{service.name}</span>
                                <span className="text-xs text-muted">{formatDuration(service.duration_min)}</span>
                              </span>
                              <span className="font-display text-lg font-semibold text-gold">
                                {formatPrice(service.price)}
                              </span>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-10 flex justify-end">
                <button type="button" className="btn-gold" disabled={selected.length === 0} onClick={() => setStep(2)}>
                  Devam Et <IconArrowRight className="size-4" />
                </button>
              </div>
            </div>
          )}

          {/* ---------- 2. BERBER ---------- */}
          {step === 2 && (
            <div>
              <h2 className="font-display text-3xl font-semibold">Berberinizi seçin</h2>
              <p className="mt-2 text-sm text-muted">Tercihiniz yoksa ilk uygun berbere yerleştirelim.</p>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => chooseBarber("any")}
                  className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${
                    barber === "any" ? "border-gold bg-gold/10" : "border-line bg-graphite hover:border-cream/30"
                  }`}
                >
                  <span className="grid size-16 shrink-0 place-items-center rounded-full border border-gold/50 text-gold">
                    <IconScissors className="size-6" />
                  </span>
                  <span>
                    <span className="block text-lg font-semibold">Fark etmez</span>
                    <span className="text-sm text-muted">En erken uygun saat</span>
                  </span>
                </button>
                {barbers.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => chooseBarber(b.id)}
                    className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${
                      barber === b.id ? "border-gold bg-gold/10" : "border-line bg-graphite hover:border-cream/30"
                    }`}
                  >
                    <span className="relative size-16 shrink-0 overflow-hidden rounded-full bg-coal">
                      {b.photo_url ? (
                        <Image
                          src={b.photo_url}
                          alt=""
                          fill
                          sizes="64px"
                          unoptimized={!b.photo_url.startsWith("https://images.unsplash.com/")}
                          className="object-cover"
                        />
                      ) : (
                        <IconUser className="m-auto mt-4 size-8 text-muted" />
                      )}
                    </span>
                    <span>
                      <span className="block text-lg font-semibold">{b.name}</span>
                      <span className="text-sm text-muted">{b.title}</span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-10 flex justify-between">
                <button type="button" className="btn-outline" onClick={() => setStep(1)}>
                  Geri
                </button>
              </div>
            </div>
          )}

          {/* ---------- 3. TARİH & SAAT ---------- */}
          {step === 3 && (
            <div>
              <h2 className="font-display text-3xl font-semibold">Gün ve saat seçin</h2>
              <p className="mt-2 text-sm text-muted">
                Toplam süre: <span className="text-cream">{formatDuration(totalDuration)}</span>
              </p>

              <div className="scroll-thin -mx-5 mt-8 flex snap-x gap-2 overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8">
                {dates.map((d) => {
                  const weekday = weekdayOf(d);
                  const open = worksOn(weekday);
                  const active = d === date;
                  const [, m, day] = d.split("-").map(Number);
                  return (
                    <button
                      key={d}
                      type="button"
                      disabled={!open}
                      onClick={() => chooseDate(d)}
                      className={`flex w-[68px] shrink-0 snap-start flex-col items-center rounded-xl border py-3 transition disabled:cursor-not-allowed disabled:opacity-30 ${
                        active ? "border-gold bg-gold text-white" : "border-line bg-graphite hover:border-cream/30"
                      }`}
                    >
                      <span className={`text-[0.65rem] font-semibold uppercase ${active ? "" : "text-muted"}`}>
                        {d === today ? "Bugün" : WEEKDAYS_SHORT[weekday]}
                      </span>
                      <span className="font-display text-2xl font-semibold">{day}</span>
                      <span className={`text-[0.65rem] ${active ? "" : "text-muted"}`}>{MONTHS_SHORT[m - 1]}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 min-h-40">
                {!date && (
                  <p className="flex items-center gap-3 text-muted">
                    <IconCalendar className="size-5 text-gold" /> Önce bir gün seçin.
                  </p>
                )}
                {date && slots === null && (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <span key={i} className="h-12 animate-pulse rounded-xl bg-graphite" />
                    ))}
                  </div>
                )}
                {date && slots !== null && slots.length === 0 && (
                  <div className="rounded-xl border border-line bg-graphite p-6 text-center">
                    <p className="font-semibold">Bu gün için boş saat kalmadı.</p>
                    <p className="mt-1 text-sm text-muted">
                      Başka bir gün ya da &quot;Fark etmez&quot; seçeneğini deneyin veya bizi arayın: {phone}
                    </p>
                  </div>
                )}
                {grouped.map((group) => (
                  <div key={group.label} className="mb-6">
                    <h3 className="mb-3 text-xs font-semibold tracking-[0.25em] text-muted uppercase">{group.label}</h3>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
                      {group.items.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSlot(s)}
                          aria-pressed={slot === s}
                          className={`h-12 rounded-xl border text-sm font-semibold tabular-nums transition ${
                            slot === s ? "border-gold bg-gold text-white" : "border-line bg-graphite hover:border-gold"
                          }`}
                        >
                          {minutesToTime(s)}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-between gap-4">
                <button type="button" className="btn-outline" onClick={() => setStep(2)}>
                  Geri
                </button>
                <button type="button" className="btn-gold" disabled={slot === null} onClick={() => setStep(4)}>
                  Devam Et <IconArrowRight className="size-4" />
                </button>
              </div>
            </div>
          )}

          {/* ---------- 4. BİLGİLER ---------- */}
          {step === 4 && date && slot !== null && (
            <form action={formAction}>
              <h2 className="font-display text-3xl font-semibold">Son adım: bilgileriniz</h2>
              <p className="mt-2 text-sm text-muted">Randevunuzla ilgili gerekirse bu numaradan size ulaşırız.</p>

              <input type="hidden" name="serviceIds" value={selected.join(",")} />
              <input type="hidden" name="barberId" value={String(barber)} />
              <input type="hidden" name="date" value={date} />
              <input type="hidden" name="startMin" value={slot} />
              <div className="hidden" aria-hidden="true">
                <label>
                  Web sitesi <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="label">Ad Soyad</label>
                  <input id="name" name="name" required minLength={3} maxLength={80} autoComplete="name" className="input" placeholder="Adınız Soyadınız" />
                </div>
                <div>
                  <label htmlFor="phone" className="label">Cep Telefonu</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    inputMode="tel"
                    autoComplete="tel"
                    className="input"
                    placeholder="05xx xxx xx xx"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="note" className="label">Not (isteğe bağlı)</label>
                  <textarea id="note" name="note" rows={3} maxLength={300} className="input resize-none" placeholder="Örn. sakal için özel bir isteğim var" />
                </div>
              </div>

              <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm text-muted">
                <input type="checkbox" name="kvkk" required className="mt-0.5 size-4 accent-[#c9a35b]" />
                <span>
                  <Link href="/kvkk" target="_blank" className="text-gold underline underline-offset-2">
                    KVKK Aydınlatma Metni
                  </Link>
                  &apos;ni okudum; randevumun oluşturulması için bilgilerimin işlenmesini kabul ediyorum.
                </span>
              </label>

              {state.error && (
                <p role="alert" className="mt-6 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-700">
                  {state.error}
                </p>
              )}

              <div className="mt-8 flex justify-between gap-4">
                <button type="button" className="btn-outline" onClick={() => setStep(3)}>
                  Geri
                </button>
                <button type="submit" className="btn-gold" disabled={pending}>
                  {pending ? "Oluşturuluyor..." : "Randevuyu Onayla"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* ---------- ÖZET ---------- */}
      <aside className="card sticky top-28 p-6 sm:p-8">
        <h2 className="eyebrow">Randevu Özeti</h2>
        <dl className="mt-6 space-y-5 text-sm">
          <div className="flex gap-3">
            <IconScissors className="mt-0.5 size-4 shrink-0 text-gold" />
            <div className="flex-1">
              <dt className="text-muted">Hizmetler</dt>
              {chosen.length === 0 ? (
                <dd className="text-cream/50">Seçilmedi</dd>
              ) : (
                chosen.map((s) => (
                  <dd key={s.id} className="mt-1 flex justify-between gap-3">
                    <span>{s.name}</span>
                    <span className="text-muted">{formatPrice(s.price)}</span>
                  </dd>
                ))
              )}
            </div>
          </div>
          <div className="flex gap-3">
            <IconUser className="mt-0.5 size-4 shrink-0 text-gold" />
            <div>
              <dt className="text-muted">Berber</dt>
              <dd className={barber === null ? "text-cream/50" : ""}>
                {barber === null ? "Seçilmedi" : barber === "any" ? "Fark etmez (ilk uygun)" : barberInfo?.name}
              </dd>
            </div>
          </div>
          <div className="flex gap-3">
            <IconClock className="mt-0.5 size-4 shrink-0 text-gold" />
            <div>
              <dt className="text-muted">Tarih & Saat</dt>
              <dd className={!date ? "text-cream/50" : ""}>
                {date ? formatDateLong(date) : "Seçilmedi"}
                {date && slot !== null && (
                  <span className="block text-gold">
                    {minutesToTime(slot)} – {minutesToTime(slot + totalDuration)}
                  </span>
                )}
              </dd>
            </div>
          </div>
        </dl>
        <div className="mt-8 flex items-end justify-between border-t border-line pt-6">
          <div>
            <p className="text-xs tracking-wider text-muted uppercase">Toplam</p>
            <p className="text-xs text-muted">{totalDuration > 0 && formatDuration(totalDuration)}</p>
          </div>
          <p className="font-display text-3xl font-semibold text-gold">{formatPrice(totalPrice)}</p>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted">Ödeme salonda yapılır. Kredi kartı geçerlidir.</p>
      </aside>
    </div>
  );
}
