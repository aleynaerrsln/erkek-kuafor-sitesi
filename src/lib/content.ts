/**
 * Sitedeki sabit tanıtım içerikleri (ÖRNEK). Görseller Unsplash'ten gelir;
 * kuaförün kendi fotoğraflarıyla public/ klasöründen değiştirilmesi önerilir.
 */
export const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const HERO_IMAGE = img("1585747860715-2ba37e788b70", 2000);
export const ABOUT_IMAGE = img("1503951914875-452162b0f3f1", 1200);
export const ABOUT_IMAGE_SMALL = img("1621605815971-fbc98d665033", 800);
export const CTA_IMAGE = img("1512690459411-b9245aed614b", 1800);

export const GALLERY = [
  { src: img("1599351431202-1e0f0137899a"), alt: "Fade kesim ve sakal detayı" },
  { src: img("1622286342621-4bd786c2447c"), alt: "Makasla doku verilen saç kesimi" },
  { src: img("1517832606299-7ae9b720a186"), alt: "Makasla sakal şekillendirme" },
  { src: img("1593702275687-f8b402bf1fb5"), alt: "Makine ile ense temizliği" },
  { src: img("1567894340315-735d7c361db0"), alt: "Kıvırcık saçta şekillendirme" },
  { src: img("1622287162716-f311baa1a2b8"), alt: "Salonda saç kesimi" },
  { src: img("1520338661084-680395057c93"), alt: "Taramalı makas kesimi" },
  { src: img("1590540179852-2110a54f813a"), alt: "Uzun saçta tarak ile şekillendirme" },
  { src: img("1503951914875-452162b0f3f1"), alt: "Ustura ile geleneksel tıraş" },
];

// ÖRNEK rakamlar ve yorumlar: yayına çıkmadan önce kuaförün gerçek verileriyle değiştirilmelidir.
export const STATS = [
  { value: "15+", label: "Yıllık deneyim" },
  { value: "12.000+", label: "Mutlu müşteri" },
  { value: "4.9", label: "Google puanı" },
  { value: "3", label: "Usta berber" },
];

export const FEATURES = [
  {
    title: "Online randevu",
    text: "Berberinizi ve saatinizi seçin, beklemeden koltuğa oturun.",
  },
  {
    title: "Şeffaf fiyatlar",
    text: "Tüm hizmet ücretleri sitede açıkça yazılı; sürpriz yok.",
  },
  {
    title: "Hijyen önceliğimiz",
    text: "Her müşteride sterilize ekipman ve tek kullanımlık malzeme.",
  },
  {
    title: "Premium ürünler",
    text: "Saç ve cilt tipinize uygun profesyonel bakım ürünleri.",
  },
];

export const TESTIMONIALS = [
  {
    name: "Mehmet K.",
    text: "Yıllardır gittiğim en iyi berber. Online randevu sayesinde artık hiç beklemiyorum, fade kesimleri kusursuz.",
  },
  {
    name: "Ahmet Y.",
    text: "Düğünüm için damat paketini aldım. Cilt bakımından sakala kadar her şey çok özenliydi, herkese tavsiye ederim.",
  },
  {
    name: "Kerem D.",
    text: "Ortam çok şık, ekip güler yüzlü. Ustura tıraşı ve sıcak havlu tam anlamıyla bir keyif.",
  },
];
