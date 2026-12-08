import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowRight } from "@/components/icons";
import { PageHero } from "@/components/section";
import { ServiceMenu } from "@/components/service-menu";
import { img } from "@/lib/content";
import { listServices } from "@/lib/data";

export const metadata: Metadata = {
  title: "Hizmetler & Fiyatlar",
  description: "Saç kesimi, sakal, ustura tıraşı, bakım ve damat paketi fiyatları.",
};

const CATEGORY_ORDER = ["Saç", "Sakal", "Bakım", "Paket"];

export default function ServicesPage() {
  const services = listServices();
  const categories = [...new Set(services.map((s) => s.category))].sort(
    (a, b) => (CATEGORY_ORDER.indexOf(a) + 1 || 99) - (CATEGORY_ORDER.indexOf(b) + 1 || 99),
  );

  return (
    <>
      <PageHero
        eyebrow="Hizmetler & Fiyatlar"
        title="Ne istediğinizi bilin, ne ödeyeceğinizi bilin."
        text="Bütün hizmetlerimiz ve güncel ücretleri. Bir hizmete tıklayarak doğrudan randevu oluşturabilirsiniz."
        image={img("1621605815971-fbc98d665033", 2000)}
      />
      <section className="pb-24">
        <div className="container-x">
          <nav className="sticky top-[73px] z-30 -mx-5 mb-12 flex gap-2 overflow-x-auto border-y border-line bg-ink/95 px-5 py-4 backdrop-blur sm:mx-0 sm:rounded-full sm:border sm:px-3 sm:py-2">
            {categories.map((category) => (
              <a
                key={category}
                href={`#${category}`}
                className="shrink-0 rounded-full px-5 py-2 text-sm font-semibold text-cream/80 transition hover:bg-graphite hover:text-gold"
              >
                {category}
              </a>
            ))}
          </nav>

          <div className="space-y-20">
            {categories.map((category) => (
              <div key={category} id={category} className="scroll-mt-40">
                <div className="mb-6 flex items-center gap-6">
                  <h2 className="font-display text-4xl font-semibold">{category}</h2>
                  <span className="h-px flex-1 bg-line" />
                </div>
                <ServiceMenu services={services.filter((s) => s.category === category)} columns={2} />
              </div>
            ))}
          </div>

          <div className="mt-20 flex flex-col items-center gap-6 rounded-2xl border border-line bg-coal p-10 text-center">
            <p className="max-w-xl text-muted">
              Fiyatlarımıza KDV dahildir. Birden fazla hizmeti tek randevuda seçebilir, toplam süreyi ve ücreti
              randevu ekranında görebilirsiniz.
            </p>
            <Link href="/randevu" className="btn-gold">
              Randevu Oluştur <IconArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
