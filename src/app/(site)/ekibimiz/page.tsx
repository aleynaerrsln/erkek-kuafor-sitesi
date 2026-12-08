import type { Metadata } from "next";
import { PageHero } from "@/components/section";
import { TeamGrid } from "@/components/team-grid";
import { img } from "@/lib/content";
import { listBarbers } from "@/lib/data";

export const metadata: Metadata = { title: "Ekibimiz" };

export default function TeamPage() {
  return (
    <>
      <PageHero
        eyebrow="Ekibimiz"
        title="Makasın arkasındaki ustalar"
        text="Deneyimli, güler yüzlü ve işini tutkuyla yapan bir ekip. Randevunuzu dilediğiniz berberden alabilirsiniz."
        image={img("1622287162716-f311baa1a2b8", 2000)}
      />
      <section className="pb-28">
        <div className="container-x">
          <TeamGrid barbers={listBarbers()} />
        </div>
      </section>
    </>
  );
}
