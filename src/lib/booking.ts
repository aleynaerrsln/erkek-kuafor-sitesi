import "server-only";
import crypto from "node:crypto";
import { db, transaction } from "./db";
import {
  getBarber,
  getServicesByIds,
  getSettings,
  getWorkingHours,
  isBarberOff,
  listBarbers,
  listBusyIntervals,
  type Settings,
} from "./data";
import { addDays, isValidDateString, shopNow, weekdayOf } from "./time";

/** Randevu saatleri bu aralıkla listelenir (dakika). */
export const SLOT_STEP_MIN = 15;
/** Aynı telefon numarasıyla aynı anda en fazla bu kadar ileri tarihli randevu olabilir. */
const MAX_ACTIVE_PER_PHONE = 2;

export function bookingWindow(settings: Settings = getSettings()) {
  const now = shopNow();
  return {
    today: now.date,
    nowMinutes: now.minutes,
    lastDate: addDays(now.date, Math.max(1, Number(settings.booking_days_ahead) || 30)),
    minNotice: Math.max(0, Number(settings.min_notice_min) || 0),
  };
}

/** Bir berberin verilen gün için, verilen süreye sığan boş başlangıç saatleri (dakika). */
export function getAvailableSlots(barberId: number, date: string, durationMin: number, settings?: Settings): number[] {
  if (!isValidDateString(date) || durationMin <= 0) return [];
  const window = bookingWindow(settings);
  if (date < window.today || date > window.lastDate) return [];
  if (!getBarber(barberId)?.is_active) return [];
  if (isBarberOff(barberId, date)) return [];

  const hours = getWorkingHours(barberId).find((h) => h.weekday === weekdayOf(date));
  if (!hours) return [];

  const busy = listBusyIntervals(barberId, date);
  const earliest = date === window.today ? window.nowMinutes + window.minNotice : 0;

  const slots: number[] = [];
  for (let start = hours.start_min; start + durationMin <= hours.end_min; start += SLOT_STEP_MIN) {
    if (start < earliest) continue;
    const end = start + durationMin;
    const overlaps = busy.some((b) => start < b.end_min && end > b.start_min);
    if (!overlaps) slots.push(start);
  }
  return slots;
}

/** "Fark etmez" seçildiğinde: herhangi bir berberin boş olduğu saatler. */
export function getAvailableSlotsAnyBarber(date: string, durationMin: number): number[] {
  const settings = getSettings();
  const all = new Set<number>();
  for (const barber of listBarbers()) {
    for (const slot of getAvailableSlots(barber.id, date, durationMin, settings)) all.add(slot);
  }
  return [...all].sort((a, b) => a - b);
}

/* ---------- Doğrulama ---------- */

/** Türkiye cep telefonu numarasını "05xx xxx xx xx" biçimine getirir; geçersizse null. */
export function normalizePhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("90") && digits.length === 12) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  if (digits.length !== 10 || !digits.startsWith("5")) return null;
  return `0${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`;
}

function generateCode(): string {
  // Karışabilecek karakterler (0/O, 1/I) çıkarıldı.
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(6);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

/* ---------- Randevu oluşturma ---------- */

export type BookingInput = {
  serviceIds: number[];
  barberId: number | null; // null = fark etmez
  date: string;
  startMin: number;
  customerName: string;
  customerPhone: string;
  note: string;
  source?: "online" | "panel";
};

export type BookingResult = { ok: true; code: string } | { ok: false; error: string };

export function createBooking(input: BookingInput): BookingResult {
  const name = input.customerName.trim().replace(/\s+/g, " ");
  if (name.length < 3 || name.length > 80) return { ok: false, error: "Lütfen adınızı ve soyadınızı yazın." };

  const phone = normalizePhone(input.customerPhone);
  if (!phone) return { ok: false, error: "Geçerli bir cep telefonu numarası girin (05xx xxx xx xx)." };

  const note = input.note.trim().slice(0, 300);

  const uniqueIds = [...new Set(input.serviceIds)].filter((id) => Number.isInteger(id) && id > 0);
  const services = getServicesByIds(uniqueIds);
  if (services.length === 0 || services.length !== uniqueIds.length) {
    return { ok: false, error: "Seçtiğiniz hizmetlerden biri artık sunulmuyor. Lütfen yeniden seçin." };
  }
  const duration = services.reduce((sum, s) => sum + s.duration_min, 0);
  const price = services.reduce((sum, s) => sum + s.price, 0);

  if (!isValidDateString(input.date) || !Number.isInteger(input.startMin)) {
    return { ok: false, error: "Geçersiz tarih veya saat." };
  }

  const settings = getSettings();
  const isPanel = input.source === "panel";

  return transaction<BookingResult>(() => {
    if (!isPanel) {
      const { count } = db
        .prepare(
          `SELECT COUNT(*) AS count FROM appointments
           WHERE customer_phone = ? AND date >= ? AND status IN ('pending','confirmed')`,
        )
        .get(phone, shopNow().date) as { count: number };
      if (count >= MAX_ACTIVE_PER_PHONE) {
        return {
          ok: false,
          error: "Bu numarayla zaten aktif randevularınız var. Değişiklik için lütfen bizi arayın.",
        };
      }
    }

    // Kontroller transaction içinde tekrar yapılır: iki kişi aynı saate aynı anda basarsa ikincisi reddedilir.
    let candidates: number[];
    if (input.barberId) {
      const barber = getBarber(input.barberId);
      if (!barber || !barber.is_active) return { ok: false, error: "Seçtiğiniz berber şu an randevu almıyor." };
      candidates = [barber.id];
    } else {
      candidates = listBarbers().map((b) => b.id);
    }

    const barberId = candidates.find((id) =>
      getAvailableSlots(id, input.date, duration, settings).includes(input.startMin),
    );
    if (!barberId) {
      return { ok: false, error: "Üzgünüz, bu saat az önce doldu. Lütfen başka bir saat seçin." };
    }

    const status = isPanel || settings.auto_confirm === "1" ? "confirmed" : "pending";
    let code = generateCode();
    while (db.prepare("SELECT 1 FROM appointments WHERE code = ?").get(code)) code = generateCode();

    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO appointments
           (code, barber_id, date, start_min, end_min, customer_name, customer_phone, note, total_price, status, source)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(code, barberId, input.date, input.startMin, input.startMin + duration, name, phone, note, price, status, input.source ?? "online");

    const insertService = db.prepare(
      "INSERT INTO appointment_services (appointment_id, service_id, name, price, duration_min) VALUES (?, ?, ?, ?, ?)",
    );
    for (const s of services) insertService.run(lastInsertRowid, s.id, s.name, s.price, s.duration_min);

    return { ok: true, code };
  });
}

/** Müşterinin kendi randevusunu kod + telefonla iptal etmesi. */
export function cancelBookingByCustomer(code: string, rawPhone: string): BookingResult {
  const phone = normalizePhone(rawPhone);
  const cleanCode = code.trim().toUpperCase();
  if (!phone || !/^[A-Z0-9]{6}$/.test(cleanCode)) {
    return { ok: false, error: "Randevu kodu veya telefon numarası hatalı." };
  }
  const row = db
    .prepare("SELECT id, date, start_min, status FROM appointments WHERE code = ? AND customer_phone = ?")
    .get(cleanCode, phone) as { id: number; date: string; start_min: number; status: string } | undefined;
  if (!row) return { ok: false, error: "Bu bilgilere ait bir randevu bulunamadı." };
  if (row.status === "cancelled") return { ok: false, error: "Bu randevu zaten iptal edilmiş." };
  if (row.status !== "pending" && row.status !== "confirmed") {
    return { ok: false, error: "Bu randevu artık iptal edilemez." };
  }
  const now = shopNow();
  if (row.date < now.date || (row.date === now.date && row.start_min <= now.minutes)) {
    return { ok: false, error: "Saati geçmiş randevular iptal edilemez." };
  }
  db.prepare("UPDATE appointments SET status = 'cancelled' WHERE id = ?").run(row.id);
  return { ok: true, code: cleanCode };
}
