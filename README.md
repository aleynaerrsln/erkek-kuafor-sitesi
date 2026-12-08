# Erkek Kuaförü Sitesi (Online Randevu + Yönetim Paneli)

Koyu + altın temalı, Türkçe erkek kuaförü sitesi. Online randevu, fiyat listesi,
ekip, Instagram videoları ve kuaförün kendi yönettiği bir panel içerir.

## Çalıştırma

```bash
npm install          # ilk seferde
npm run dev          # http://localhost:3000
```

Panel: `http://localhost:3000/panel`. Şifre `.env.local` dosyasındaki `ADMIN_PASSWORD`.
İlk çalıştırmada `data/kuafor.db` oluşur ve **örnek verilerle** dolar.

## Sayfalar

| Adres | İçerik |
|---|---|
| `/` | Ana sayfa: açılış, rakamlar, hakkımızda, fiyatlar, ekip, Instagram, yorumlar, harita |
| `/hizmetler` | Kategorili fiyat listesi; bir hizmete tıklayınca randevuya gider |
| `/ekibimiz` | Berberler; her birinden doğrudan randevu |
| `/galeri` | Fotoğraflar + panelden eklenen Instagram reels |
| `/iletisim` | Adres, telefon, WhatsApp, harita |
| `/randevu` | 4 adımlı randevu: hizmet, berber (veya "fark etmez"), gün/saat, bilgiler |
| `/randevu/iptal` | Müşteri randevusunu kod + telefonla iptal eder |
| `/panel` | Genel bakış, randevu onay/iptal, hizmet-fiyat, ekip-çalışma saati-izin, Instagram, ayarlar |

## Randevu kuralları

- Boş saatler berberin haftalık çalışma saatinden, izin günlerinden ve mevcut randevulardan hesaplanır (15 dk aralık).
- Aynı saate iki randevu alınamaz. Kontrol, kayıt anında veritabanı işlemi (transaction) içinde tekrarlanır.
- Hizmet süresi ve fiyatı sunucuda hesaplanır, tarayıcıdan gelen değere güvenilmez.
- Bir telefon numarasıyla aynı anda en fazla 2 ileri tarihli randevu alınabilir. Formda bot tuzağı (honeypot) ve KVKK onayı vardır.
- Tüm saatler Europe/Istanbul saat dilimine göre hesaplanır.

## Teknik yapı

- Next.js 16 (App Router, Server Actions), TypeScript, Tailwind CSS v4
- Veritabanı: Node.js'in yerleşik SQLite modülü (`node:sqlite`), ek kurulum gerektirmez
- Veri erişimi `src/lib/data.ts`, randevu mantığı `src/lib/booking.ts` içindedir. PostgreSQL'e geçişte yalnızca bu katman değişir.
- Panel oturumu HMAC imzalı, httpOnly çerezle tutulur. Hatalı giriş denemeleri sınırlandırılır.

## Yayına çıkmadan önce

1. `.env.local` içindeki `ADMIN_PASSWORD` ve `SESSION_SECRET` değerlerini değiştirin.
2. Panel > İşletme Ayarları'ndan gerçek ad, adres, telefon, WhatsApp ve Instagram bilgilerini girin.
3. `src/lib/content.ts` içindeki **örnek** rakamları ve müşteri yorumlarını gerçekleriyle değiştirin. Uydurma yorum yayınlamayın.
4. Unsplash örnek fotoğraflarını kuaförün kendi fotoğraflarıyla değiştirin (`public/` klasörü).
5. KVKK metnini (`/kvkk`) bir hukukçuya kontrol ettirin.
6. SQLite dosyası kalıcı disk ister. Vercel gibi sunucusuz ortamlar yerine bir VPS kullanın (ör. `npm run build && npm start`, önünde Nginx).
