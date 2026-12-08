import type { Metadata } from "next";
import { CancelForm } from "./cancel-form";

export const metadata: Metadata = { title: "Randevu İptali", robots: { index: false } };

export default function CancelPage() {
  return (
    <section className="pt-36 pb-28 sm:pt-44">
      <div className="container-x max-w-lg">
        <span className="eyebrow">Randevu İptali</span>
        <h1 className="mt-5 font-display text-4xl font-semibold">Randevunuzu iptal edin</h1>
        <p className="mt-4 text-muted">
          Randevu kodunuzu ve randevu alırken kullandığınız telefon numarasını girin. Böylece o saati başka bir
          müşterimize açabiliriz.
        </p>
        <CancelForm />
      </div>
    </section>
  );
}
