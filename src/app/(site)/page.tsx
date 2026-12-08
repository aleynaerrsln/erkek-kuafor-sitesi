import Image from "next/image";
import Link from "next/link";
import { IconArrowRight, IconCheck, IconClock, IconInstagram, IconPhone, IconPin, IconStar } from "@/components/icons";
import { InstagramFeed } from "@/components/instagram-section";
import { SectionHeading } from "@/components/section";
import { ServiceMenu } from "@/components/service-menu";
import { TeamGrid } from "@/components/team-grid";
import { ABOUT_IMAGE, ABOUT_IMAGE_SMALL, CTA_IMAGE, FEATURES, HERO_IMAGE, STATS, TESTIMONIALS } from "@/lib/content";
import { getSettings, listBarbers, listInstagramPosts, listServices } from "@/lib/data";
import { instagramUrl, mapsDirectionsUrl, mapsEmbedUrl, telUrl } from "@/lib/links";

export default function HomePage() {
  const settings = getSettings();
  const services = listServices();
  const barbers = listBarbers();
  const posts = listInstagramPosts();
  const featured = services.filter((s) => s.category !== "Paket").slice(0, 8);
  const pkg = services.find((s) => s.category === "Paket");

  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className="relative isolate flex min-h-svh items-end overflow-hidden pb-16 sm:items-center sm:pb-0">
        <Image src={HERO_IMAGE} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/30" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-ink to-transparent" />

        <div className="container-x pt-32">
          <div className="max-w-2xl animate-fade-up">
            <span className="eyebrow">Erkek Kuaförü · Since 2011</span>
            <h1 className="mt-6 font-display text-5xl leading-[1.02] font-semibold text-balance sm:text-7xl">
              Klasik ustalık, <span className="gold-text italic">modern</span> tarz.
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-cream/80">
              Saç kesiminden ustura tıraşına, sakal tasarımından cilt bakımına kadar her detayı özenle işliyoruz.
              Berberinizi seçin, randevunuzu saniyeler içinde alın.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/randevu" className="btn-gold">
                Online Randevu Al <IconArrowRight className="size-4" />
              </Link>
              <Link href="/hizmetler" className="btn-outline">
                Hizmetler & Fiyatlar
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-cream/70">
              <span className="flex items-center gap-2">
                <IconClock className="size-4 text-gold" /> {settings.hours_text.split("\n")[0]}
              </span>
              <a href={telUrl(settings.phone)} className="flex items-center gap-2 hover:text-gold">
                <IconPhone className="size-4 text-gold" /> {settings.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- RAKAMLAR ---------- */}
      <section className="border-y border-line bg-coal">
        <div className="container-x grid grid-cols-2 divide-line lg:grid-cols-4 lg:divide-x">
          {STATS.map((stat) => (
            <div key={stat.label} className="px-4 py-10 text-center">
              <p className="font-display text-4xl font-semibold text-gold sm:text-5xl">{stat.value}</p>
              <p className="mt-2 text-xs font-semibold tracking-[0.2em] text-muted uppercase">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- HAKKIMIZDA ---------- */}
      <section className="py-24 sm:py-32">
        <div className="container-x grid items-center gap-16 lg:grid-cols-2">
          <div className="relative mx-auto w-full max-w-lg lg:mx-0">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line">
              <Image src={ABOUT_IMAGE} alt="Ustura ile geleneksel tıraş" fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" />
            </div>
            <div className="absolute -right-4 -bottom-10 hidden w-1/2 overflow-hidden rounded-2xl border-4 border-ink sm:block">
              <div className="relative aspect-square">
                <Image src={ABOUT_IMAGE_SMALL} alt="Berber ekipmanları" fill sizes="20vw" className="object-cover" />
              </div>
            </div>
            <div className="absolute top-8 -left-4 rounded-2xl border border-gold/40 bg-ink/90 px-6 py-5 backdrop-blur">
              <p className="font-display text-4xl font-semibold text-gold">15</p>
              <p className="text-xs tracking-widest text-muted uppercase">Yıllık ustalık</p>
            </div>
          </div>

          <div>
            <SectionHeading
              eyebrow="Hakkımızda"
              title={
                <>
                  Bir saç kesiminden <span className="gold-text italic">fazlası</span>
                </>
              }
              text={`${settings.business_name}, berberliği bir zanaat olarak gören ustaların bir araya geldiği bir salon. Sıcak havlu, keskin ustura ve doğru kesim; acele etmeden, size ayrılmış zamanda.`}
            />
            <ul className="mt-10 grid gap-6 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <li key={feature.title} className="flex gap-4">
                  <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
                    <IconCheck className="size-4" />
                  </span>
                  <span>
                    <span className="block font-semibold">{feature.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted">{feature.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- HİZMETLER ---------- */}
      <section className="border-y border-line bg-coal py-24 sm:py-32">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SectionHeading
              eyebrow="Hizmetler & Fiyatlar"
              title="Şeffaf fiyat, kusursuz işçilik"
              text="Tüm ücretler KDV dahildir. Birden fazla hizmeti tek randevuda birleştirebilirsiniz."
            />
            <Link href="/hizmetler" className="btn-outline">
              Tüm Fiyat Listesi <IconArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-14">
            <ServiceMenu services={featured} columns={2} />
          </div>
          {pkg && (
            <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl border border-gold/40 bg-gradient-to-r from-gold/15 to-transparent p-8 sm:flex-row sm:items-center">
              <div>
                <p className="eyebrow">Özel Paket</p>
                <h3 className="mt-3 font-display text-3xl font-semibold">{pkg.name}</h3>
                <p className="mt-2 max-w-xl text-sm text-muted">{pkg.description}</p>
              </div>
              <Link href={`/randevu?hizmet=${pkg.id}`} className="btn-gold shrink-0">
                Paketi Ayırt
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ---------- EKİP ---------- */}
      <section className="py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            eyebrow="Ekibimiz"
            title="Ustalarımızla tanışın"
            text="Her biri kendi alanında uzman. Randevu alırken dilediğiniz berberi seçebilirsiniz."
            align="center"
          />
          <div className="mt-16">
            <TeamGrid barbers={barbers} />
          </div>
        </div>
      </section>

      {/* ---------- INSTAGRAM ---------- */}
      <section className="border-y border-line bg-coal py-24 sm:py-32">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SectionHeading
              eyebrow="Instagram"
              title="Son çalışmalarımız"
              text="Kesimlerimizi, dönüşüm videolarımızı ve salondan kareleri Instagram hesabımızda paylaşıyoruz."
            />
            <a href={instagramUrl(settings.instagram)} target="_blank" rel="noopener noreferrer" className="btn-outline">
              <IconInstagram className="size-4" /> @{settings.instagram}
            </a>
          </div>
          <div className="mt-14">
            <InstagramFeed posts={posts} handle={settings.instagram} limit={posts.length ? 3 : 8} />
          </div>
        </div>
      </section>

      {/* ---------- YORUMLAR ---------- */}
      <section className="py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading eyebrow="Müşteri Yorumları" title="Bizi tercih edenler ne diyor?" align="center" />
          <div className="mt-16 grid gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="card relative p-8">
                <span className="absolute top-4 right-6 font-display text-7xl leading-none text-gold/20">&ldquo;</span>
                <div className="flex gap-1 text-gold">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <IconStar key={i} className="size-4" />
                  ))}
                </div>
                <blockquote className="mt-5 leading-relaxed text-cream/85">{t.text}</blockquote>
                <figcaption className="mt-6 text-sm font-semibold text-gold">— {t.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- ÇAĞRI ---------- */}
      <section className="relative isolate overflow-hidden py-28">
        <Image src={CTA_IMAGE} alt="" fill sizes="100vw" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-ink/80" />
        <div className="container-x text-center">
          <h2 className="mx-auto max-w-3xl font-display text-4xl leading-tight font-semibold text-balance sm:text-6xl">
            Koltuğunuz <span className="gold-text italic">hazır.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-cream/75">
            Sıra beklemeyin. Uygun saati görün, randevunuzu bir dakikadan kısa sürede oluşturun.
          </p>
          <Link href="/randevu" className="btn-gold mt-10">
            Hemen Randevu Al <IconArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* ---------- KONUM ---------- */}
      <section className="py-24 sm:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <SectionHeading eyebrow="Konum" title="Bizi ziyaret edin" />
            <ul className="mt-10 space-y-6">
              <li className="flex gap-4">
                <IconPin className="mt-1 size-5 shrink-0 text-gold" />
                <span>
                  <span className="block font-semibold">Adres</span>
                  <span className="text-muted">{settings.address}</span>
                </span>
              </li>
              <li className="flex gap-4">
                <IconClock className="mt-1 size-5 shrink-0 text-gold" />
                <span>
                  <span className="block font-semibold">Çalışma saatleri</span>
                  <span className="whitespace-pre-line text-muted">{settings.hours_text}</span>
                </span>
              </li>
              <li className="flex gap-4">
                <IconPhone className="mt-1 size-5 shrink-0 text-gold" />
                <span>
                  <span className="block font-semibold">Telefon</span>
                  <a href={telUrl(settings.phone)} className="text-muted hover:text-gold">{settings.phone}</a>
                </span>
              </li>
            </ul>
            <a href={mapsDirectionsUrl(settings.map_query)} target="_blank" rel="noopener noreferrer" className="btn-outline mt-10">
              Yol Tarifi Al <IconArrowRight className="size-4" />
            </a>
          </div>
          <div className="overflow-hidden rounded-2xl border border-line lg:col-span-3">
            <iframe
              title="Konum haritası"
              src={mapsEmbedUrl(settings.map_query)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[380px] w-full grayscale invert-[0.9] hue-rotate-180"
            />
          </div>
        </div>
      </section>
    </>
  );
}
