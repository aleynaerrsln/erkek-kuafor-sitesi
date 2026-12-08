import type { Metadata } from "next";
import { IconClock, IconInstagram, IconPhone, IconPin, IconWhatsApp } from "@/components/icons";
import { PageHero } from "@/components/section";
import { img } from "@/lib/content";
import { getSettings } from "@/lib/data";
import { instagramUrl, mapsDirectionsUrl, mapsEmbedUrl, telUrl, whatsappUrl } from "@/lib/links";

export const metadata: Metadata = { title: "İletişim" };

export default function ContactPage() {
  const s = getSettings();
  const cards = [
    { icon: IconPin, title: "Adres", body: s.address, href: mapsDirectionsUrl(s.map_query), cta: "Yol tarifi al" },
    { icon: IconPhone, title: "Telefon", body: s.phone, href: telUrl(s.phone), cta: "Hemen ara" },
    { icon: IconWhatsApp, title: "WhatsApp", body: "Sorularınız için yazın", href: whatsappUrl(s.whatsapp), cta: "Mesaj gönder" },
    { icon: IconInstagram, title: "Instagram", body: `@${s.instagram}`, href: instagramUrl(s.instagram), cta: "Takip et" },
  ];

  return (
    <>
      <PageHero
        eyebrow="İletişim"
        title="Size bir telefon, bir mesaj kadar yakınız."
        image={img("1585747860715-2ba37e788b70", 2000)}
      />
      <section className="pb-28">
        <div className="container-x">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map(({ icon: Icon, title, body, href, cta }) => (
              <a
                key={title}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="card group p-7 transition hover:border-gold/60"
              >
                <span className="grid size-12 place-items-center rounded-full bg-gold/10 text-gold">
                  <Icon className="size-5" />
                </span>
                <h2 className="mt-6 font-display text-2xl font-semibold">{title}</h2>
                <p className="mt-2 text-sm text-muted">{body}</p>
                <p className="mt-6 text-sm font-semibold text-gold group-hover:text-gold-soft">{cta} →</p>
              </a>
            ))}
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            <div className="card p-8">
              <span className="grid size-12 place-items-center rounded-full bg-gold/10 text-gold">
                <IconClock className="size-5" />
              </span>
              <h2 className="mt-6 font-display text-2xl font-semibold">Çalışma Saatleri</h2>
              <p className="mt-4 leading-8 whitespace-pre-line text-muted">{s.hours_text}</p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-line lg:col-span-2">
              <iframe
                title="Konum haritası"
                src={mapsEmbedUrl(s.map_query)}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-[360px] w-full grayscale invert-[0.9] hue-rotate-180"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
