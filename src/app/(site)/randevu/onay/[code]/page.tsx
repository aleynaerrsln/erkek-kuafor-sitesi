import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconCheck } from "@/components/icons";
import { getAppointmentByCode, getSettings } from "@/lib/data";
import { whatsappUrl } from "@/lib/links";
import { formatDateLong, formatPrice, minutesToTime } from "@/lib/time";

export const metadata: Metadata = { title: "Randevunuz Alındı", robots: { index: false } };

export default async function ConfirmationPage({ params }: PageProps<"/randevu/onay/[code]">) {
  const { code } = await params;
  const appointment = getAppointmentByCode(code.toUpperCase());
  if (!appointment) notFound();
  const settings = getSettings();
  const pending = appointment.status === "pending";

  const rows = [
    ["Randevu kodu", appointment.code],
    ["Tarih", formatDateLong(appointment.date)],
    ["Saat", `${minutesToTime(appointment.start_min)} – ${minutesToTime(appointment.end_min)}`],
    ["Berber", appointment.barber_name],
    ["Hizmetler", appointment.services],
    ["Toplam", formatPrice(appointment.total_price)],
  ];

  return (
    <section className="pt-36 pb-28 sm:pt-44">
      <div className="container-x max-w-2xl">
        <div className="card overflow-hidden">
          <div className="border-b border-line bg-gradient-to-b from-gold/15 to-transparent px-8 pt-12 pb-10 text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-gold text-white">
              <IconCheck className="size-8" />
            </span>
            <h1 className="mt-6 font-display text-4xl font-semibold">
              {appointment.status === "cancelled" ? "Randevu iptal edildi" : "Randevunuz alındı!"}
            </h1>
            <p className="mx-auto mt-3 max-w-md text-muted">
              {appointment.status === "cancelled"
                ? "Bu randevu iptal edilmiş durumda."
                : pending
                  ? "Talebiniz bize ulaştı. Salonumuz kısa süre içinde onaylayacaktır."
                  : "Sizi bekliyor olacağız. Lütfen randevu saatinizden 5 dakika önce salonda olun."}
            </p>
          </div>
          <dl className="divide-y divide-line px-8">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-6 py-4 text-sm">
                <dt className="text-muted">{label}</dt>
                <dd className={`text-right font-semibold ${label === "Randevu kodu" ? "tracking-[0.3em] text-gold" : ""}`}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col gap-3 border-t border-line p-8 sm:flex-row">
            <a
              href={whatsappUrl(
                settings.whatsapp,
                `Merhaba, ${appointment.code} kodlu randevum hakkında yazıyorum.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold flex-1"
            >
              WhatsApp ile yaz
            </a>
            <Link href="/" className="btn-outline flex-1">
              Ana sayfaya dön
            </Link>
          </div>
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          Gelemeyecek misiniz?{" "}
          <Link href="/randevu/iptal" className="text-gold underline underline-offset-2">
            Randevunuzu iptal edin
          </Link>{" "}
          (randevu kodunuzu not alın).
        </p>
      </div>
    </section>
  );
}
