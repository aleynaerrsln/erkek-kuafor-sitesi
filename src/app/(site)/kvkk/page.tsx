import type { Metadata } from "next";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "KVKK Aydınlatma Metni" };

/** ÖRNEK metin: yayına çıkmadan önce bir hukukçuya kontrol ettirilmelidir. */
export default function KvkkPage() {
  const s = getSettings();
  return (
    <section className="pt-40 pb-28">
      <div className="container-x max-w-3xl">
        <span className="eyebrow">Yasal</span>
        <h1 className="mt-5 font-display text-4xl font-semibold sm:text-5xl">KVKK Aydınlatma Metni</h1>
        <div className="mt-10 space-y-6 leading-relaxed text-cream/80">
          <p>
            6698 sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;) uyarınca, {s.business_name} olarak veri
            sorumlusu sıfatıyla, online randevu sistemi üzerinden paylaştığınız kişisel verilerinizi aşağıda açıklanan
            kapsamda işlemekteyiz.
          </p>
          <h2 className="font-display text-2xl text-cream">İşlenen veriler</h2>
          <p>Ad-soyad, cep telefonu numarası, randevu tarihi/saati, seçilen hizmetler ve isteğe bağlı notunuz.</p>
          <h2 className="font-display text-2xl text-cream">İşleme amacı</h2>
          <p>
            Randevunuzun oluşturulması, yönetilmesi, gerektiğinde randevunuzla ilgili sizinle iletişime geçilmesi ve
            hizmetin sunulması.
          </p>
          <h2 className="font-display text-2xl text-cream">Hukuki sebep ve saklama</h2>
          <p>
            Verileriniz KVKK m.5/2-c (sözleşmenin kurulması ve ifası) kapsamında işlenir, üçüncü kişilerle reklam
            amacıyla paylaşılmaz ve yasal saklama süreleri sonunda silinir veya anonimleştirilir.
          </p>
          <h2 className="font-display text-2xl text-cream">Haklarınız</h2>
          <p>
            KVKK m.11 kapsamındaki haklarınızı kullanmak için {s.email} adresine veya {s.address} adresine
            başvurabilirsiniz.
          </p>
        </div>
      </div>
    </section>
  );
}
