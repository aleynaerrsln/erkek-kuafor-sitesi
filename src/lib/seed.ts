import type { DatabaseSync } from "node:sqlite";

/**
 * Veritabanı boşsa örnek verilerle doldurur.
 * Buradaki isim, adres, telefon ve fiyatların hepsi ÖRNEKTİR;
 * gerçek bilgiler kuaför panelinden (/panel) güncellenir.
 */
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=75`;

export const DEFAULT_SETTINGS: Record<string, string> = {
  business_name: "Altın Makas",
  business_tagline: "Barber & Grooming",
  phone: "0555 000 00 00",
  whatsapp: "905550000000",
  email: "info@ornek-berber.com",
  address: "Örnek Mah. Berber Sok. No: 1, Kadıköy / İstanbul",
  map_query: "Kadıköy, İstanbul",
  instagram: "altinmakas.ornek",
  hours_text: "Pazartesi – Cumartesi: 09:00 – 21:00\nPazar: 11:00 – 18:00",
  auto_confirm: "0",
  booking_days_ahead: "30",
  min_notice_min: "60",
};

const SERVICES: Array<[string, string, string, number, number]> = [
  // [ad, kategori, açıklama, süre(dk), fiyat(₺)]
  ["Saç Kesimi", "Saç", "Yüz hattınıza uygun kesim, yıkama ve şekillendirme.", 40, 600],
  ["Saç + Sakal", "Saç", "Saç kesimi ile sakal tasarımının bir arada olduğu klasik paket.", 60, 900],
  ["Skin Fade", "Saç", "Sıfırdan yükselen geçişli, keskin hatlı modern kesim.", 50, 750],
  ["Çocuk Saç Kesimi", "Saç", "12 yaş altı için sabırlı ve özenli kesim.", 30, 400],
  ["Sakal Tasarımı", "Sakal", "Makas ve ustura ile şekillendirme, sıcak havlu.", 30, 400],
  ["Geleneksel Ustura Tıraşı", "Sakal", "Sıcak havlu, köpük ve ustura ile klasik Türk tıraşı.", 35, 450],
  ["Saç Yıkama & Fön", "Bakım", "Masajlı yıkama ve fön ile şekillendirme.", 20, 250],
  ["Cilt Bakımı", "Bakım", "Temizleme, siyah nokta maskesi ve nemlendirme.", 40, 700],
  ["Saç Boyama", "Bakım", "Beyaz kapatma veya doğal tonlarda renklendirme.", 60, 1000],
  ["Kaş & Ağda", "Bakım", "Kaş düzeltme, kulak ve burun ağdası.", 15, 200],
  ["Damat Paketi", "Paket", "Saç, sakal, cilt bakımı ve fön; özel gününüz için tam hazırlık.", 120, 3500],
];

const BARBERS: Array<[string, string, string, string]> = [
  // [ad, unvan, kısa tanıtım, fotoğraf]
  ["Emre Usta", "Kurucu & Baş Berber", "15 yıllık deneyimiyle klasik kesimler ve ustura tıraşında uzman.", unsplash("1506794778202-cad84cf45f1d")],
  ["Burak", "Fade Uzmanı", "Skin fade ve modern kesimlerde keskin hatlar onun imzası.", unsplash("1500648767791-00dcc994a43e")],
  ["Can", "Sakal & Bakım Uzmanı", "Sakal tasarımı ve cilt bakımında titiz ve detaycı.", unsplash("1507003211169-0a1dd7228f2d")],
];

export function seedDatabase(db: DatabaseSync): void {
  const insertSetting = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) insertSetting.run(key, value);

  const { count: serviceCount } = db.prepare("SELECT COUNT(*) AS count FROM services").get() as { count: number };
  if (serviceCount === 0) {
    const insert = db.prepare(
      "INSERT INTO services (name, category, description, duration_min, price, sort_order) VALUES (?, ?, ?, ?, ?, ?)",
    );
    SERVICES.forEach(([name, category, description, duration, price], index) =>
      insert.run(name, category, description, duration, price, index),
    );
  }

  const { count: barberCount } = db.prepare("SELECT COUNT(*) AS count FROM barbers").get() as { count: number };
  if (barberCount === 0) {
    const insertBarber = db.prepare(
      "INSERT INTO barbers (name, title, bio, photo_url, sort_order) VALUES (?, ?, ?, ?, ?)",
    );
    const insertHours = db.prepare(
      "INSERT INTO working_hours (barber_id, weekday, start_min, end_min) VALUES (?, ?, ?, ?)",
    );
    BARBERS.forEach(([name, title, bio, photo], index) => {
      const { lastInsertRowid } = insertBarber.run(name, title, bio, photo, index);
      for (let weekday = 1; weekday <= 6; weekday++) insertHours.run(lastInsertRowid, weekday, 9 * 60, 21 * 60);
      // Pazar günü yalnızca ilk iki berber çalışır (örnek).
      if (index < 2) insertHours.run(lastInsertRowid, 0, 11 * 60, 18 * 60);
    });
  }
}
