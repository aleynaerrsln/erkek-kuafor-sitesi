import Link from "next/link";
import type { Settings } from "@/lib/data";
import { instagramUrl, telUrl, whatsappUrl } from "@/lib/links";
import { IconInstagram, IconPhone, IconPin, IconScissors, IconWhatsApp } from "./icons";

export function SiteFooter({ settings }: { settings: Settings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-auto border-t border-line bg-coal">
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full border border-gold/60 text-gold">
              <IconScissors className="size-5" />
            </span>
            <span className="font-display text-2xl font-semibold">{settings.business_name}</span>
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
            Klasik berberlik geleneğini modern tekniklerle buluşturuyoruz. Her kesim, size özel.
          </p>
          <div className="mt-6 flex gap-3">
            <a
              href={instagramUrl(settings.instagram)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="grid size-10 place-items-center rounded-full border border-line text-cream transition hover:border-gold hover:text-gold"
            >
              <IconInstagram className="size-5" />
            </a>
            <a
              href={whatsappUrl(settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="grid size-10 place-items-center rounded-full border border-line text-cream transition hover:border-gold hover:text-gold"
            >
              <IconWhatsApp className="size-[18px]" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="eyebrow">Sayfalar</h3>
          <ul className="mt-6 space-y-3 text-sm text-cream/80">
            <li><Link className="hover:text-gold" href="/hizmetler">Hizmetler & Fiyatlar</Link></li>
            <li><Link className="hover:text-gold" href="/ekibimiz">Ekibimiz</Link></li>
            <li><Link className="hover:text-gold" href="/galeri">Galeri</Link></li>
            <li><Link className="hover:text-gold" href="/randevu">Online Randevu</Link></li>
            <li><Link className="hover:text-gold" href="/randevu/iptal">Randevu İptali</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="eyebrow">Çalışma Saatleri</h3>
          <p className="mt-6 text-sm leading-7 whitespace-pre-line text-cream/80">{settings.hours_text}</p>
        </div>

        <div>
          <h3 className="eyebrow">İletişim</h3>
          <ul className="mt-6 space-y-4 text-sm text-cream/80">
            <li className="flex gap-3">
              <IconPin className="mt-0.5 size-4 shrink-0 text-gold" />
              <span>{settings.address}</span>
            </li>
            <li>
              <a href={telUrl(settings.phone)} className="flex gap-3 hover:text-gold">
                <IconPhone className="mt-0.5 size-4 shrink-0 text-gold" />
                {settings.phone}
              </a>
            </li>
            <li>
              <a
                href={instagramUrl(settings.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex gap-3 hover:text-gold"
              >
                <IconInstagram className="mt-0.5 size-4 shrink-0 text-gold" />@{settings.instagram}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-muted sm:flex-row">
          <p>© {year} {settings.business_name}. Tüm hakları saklıdır.</p>
          <Link href="/kvkk" className="hover:text-gold">KVKK Aydınlatma Metni</Link>
        </div>
      </div>
    </footer>
  );
}
