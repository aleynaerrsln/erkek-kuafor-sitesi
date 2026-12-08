import type { Metadata } from "next";
import { BookingWizard } from "@/components/booking-wizard";
import { bookingWindow } from "@/lib/booking";
import { getAllWorkingHours, getSettings, listBarbers, listServices } from "@/lib/data";

export const metadata: Metadata = {
  title: "Online Randevu",
  description: "Hizmetinizi ve berberinizi seçin, uygun saati görün, randevunuzu hemen oluşturun.",
};

export default async function BookingPage({ searchParams }: PageProps<"/randevu">) {
  const params = await searchParams;
  const settings = getSettings();
  const barbers = listBarbers();
  const activeIds = new Set(barbers.map((b) => b.id));
  const window = bookingWindow(settings);

  const preService = Number(params.hizmet);
  const preBarber = Number(params.berber);

  return (
    <section className="pt-32 pb-24 sm:pt-40">
      <div className="container-x">
        <div className="max-w-2xl">
          <span className="eyebrow">Online Randevu</span>
          <h1 className="mt-5 font-display text-4xl leading-tight font-semibold sm:text-5xl">
            Randevunuzu <span className="gold-text italic">dört adımda</span> oluşturun
          </h1>
        </div>
        <div className="mt-12">
          <BookingWizard
            services={listServices().map(({ id, name, category, duration_min, price }) => ({
              id,
              name,
              category,
              duration_min,
              price,
            }))}
            barbers={barbers.map(({ id, name, title, photo_url }) => ({ id, name, title, photo_url }))}
            workingDays={getAllWorkingHours()
              .filter((h) => activeIds.has(h.barber_id))
              .map((h) => ({ barberId: h.barber_id, weekday: h.weekday }))}
            today={window.today}
            lastDate={window.lastDate}
            initialServiceId={Number.isInteger(preService) && preService > 0 ? preService : null}
            initialBarberId={activeIds.has(preBarber) ? preBarber : null}
            phone={settings.phone}
          />
        </div>
      </div>
    </section>
  );
}
