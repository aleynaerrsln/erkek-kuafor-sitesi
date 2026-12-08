import "server-only";
import { db } from "./db";
import { DEFAULT_SETTINGS } from "./seed";

/* ---------- Tipler ---------- */

export type Service = {
  id: number;
  name: string;
  category: string;
  description: string;
  duration_min: number;
  price: number;
  is_active: number;
  sort_order: number;
};

export type Barber = {
  id: number;
  name: string;
  title: string;
  bio: string;
  photo_url: string;
  instagram: string;
  is_active: number;
  sort_order: number;
};

export type WorkingHours = { barber_id: number; weekday: number; start_min: number; end_min: number };
export type TimeOff = { id: number; barber_id: number; date: string; note: string };

export type AppointmentStatus = "pending" | "confirmed" | "cancelled" | "completed" | "no_show";

export type Appointment = {
  id: number;
  code: string;
  barber_id: number;
  barber_name: string;
  date: string;
  start_min: number;
  end_min: number;
  customer_name: string;
  customer_phone: string;
  note: string;
  total_price: number;
  status: AppointmentStatus;
  source: string;
  created_at: string;
  services: string;
};

export type InstagramPost = { id: number; url: string; caption: string; sort_order: number };

export type Settings = typeof DEFAULT_SETTINGS;

/** Aktif (iptal edilmemiş) randevu durumları: bunlar takvimde yer kaplar. */
export const BLOCKING_STATUSES: AppointmentStatus[] = ["pending", "confirmed", "completed"];

/* ---------- Ayarlar ---------- */

export function getSettings(): Settings {
  const rows = db.prepare("SELECT key, value FROM settings").all() as Array<{ key: string; value: string }>;
  const settings = { ...DEFAULT_SETTINGS };
  for (const row of rows) settings[row.key] = row.value;
  return settings;
}

export function updateSettings(values: Partial<Settings>): void {
  const upsert = db.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
  );
  for (const [key, value] of Object.entries(values)) {
    if (key in DEFAULT_SETTINGS && typeof value === "string") upsert.run(key, value);
  }
}

/* ---------- Hizmetler ---------- */

export function listServices({ includeInactive = false } = {}): Service[] {
  const where = includeInactive ? "" : "WHERE is_active = 1";
  return db.prepare(`SELECT * FROM services ${where} ORDER BY sort_order, id`).all() as Service[];
}

export function getServicesByIds(ids: number[]): Service[] {
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => "?").join(",");
  return db
    .prepare(`SELECT * FROM services WHERE is_active = 1 AND id IN (${placeholders})`)
    .all(...ids) as Service[];
}

export function saveService(input: Omit<Service, "id"> & { id?: number }): void {
  const values = [
    input.name,
    input.category,
    input.description,
    input.duration_min,
    input.price,
    input.is_active,
    input.sort_order,
  ];
  if (input.id) {
    db.prepare(
      `UPDATE services SET name = ?, category = ?, description = ?, duration_min = ?, price = ?,
       is_active = ?, sort_order = ? WHERE id = ?`,
    ).run(...values, input.id);
  } else {
    db.prepare(
      `INSERT INTO services (name, category, description, duration_min, price, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(...values);
  }
}

export function deleteService(id: number): void {
  db.prepare("DELETE FROM services WHERE id = ?").run(id);
}

/* ---------- Berberler ---------- */

export function listBarbers({ includeInactive = false } = {}): Barber[] {
  const where = includeInactive ? "" : "WHERE is_active = 1";
  return db.prepare(`SELECT * FROM barbers ${where} ORDER BY sort_order, id`).all() as Barber[];
}

export function getBarber(id: number): Barber | undefined {
  return db.prepare("SELECT * FROM barbers WHERE id = ?").get(id) as Barber | undefined;
}

export function saveBarber(input: Omit<Barber, "id"> & { id?: number }): number {
  const values = [input.name, input.title, input.bio, input.photo_url, input.instagram, input.is_active, input.sort_order];
  if (input.id) {
    db.prepare(
      `UPDATE barbers SET name = ?, title = ?, bio = ?, photo_url = ?, instagram = ?, is_active = ?, sort_order = ?
       WHERE id = ?`,
    ).run(...values, input.id);
    return input.id;
  }
  const result = db
    .prepare(
      `INSERT INTO barbers (name, title, bio, photo_url, instagram, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(...values);
  return Number(result.lastInsertRowid);
}

/** Geçmiş randevusu olan berber silinmez, pasife alınır (kayıtlar korunur). */
export function deleteOrDeactivateBarber(id: number): "deleted" | "deactivated" {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM appointments WHERE barber_id = ?").get(id) as {
    count: number;
  };
  if (count > 0) {
    db.prepare("UPDATE barbers SET is_active = 0 WHERE id = ?").run(id);
    return "deactivated";
  }
  db.prepare("DELETE FROM barbers WHERE id = ?").run(id);
  return "deleted";
}

export function getWorkingHours(barberId: number): WorkingHours[] {
  return db
    .prepare("SELECT * FROM working_hours WHERE barber_id = ? ORDER BY weekday")
    .all(barberId) as WorkingHours[];
}

export function getAllWorkingHours(): WorkingHours[] {
  return db.prepare("SELECT * FROM working_hours").all() as WorkingHours[];
}

export function replaceWorkingHours(barberId: number, hours: Array<Omit<WorkingHours, "barber_id">>): void {
  db.prepare("DELETE FROM working_hours WHERE barber_id = ?").run(barberId);
  const insert = db.prepare("INSERT INTO working_hours (barber_id, weekday, start_min, end_min) VALUES (?, ?, ?, ?)");
  for (const h of hours) insert.run(barberId, h.weekday, h.start_min, h.end_min);
}

export function listTimeOff(fromDate: string): Array<TimeOff & { barber_name: string }> {
  return db
    .prepare(
      `SELECT t.*, b.name AS barber_name FROM time_off t JOIN barbers b ON b.id = t.barber_id
       WHERE t.date >= ? ORDER BY t.date`,
    )
    .all(fromDate) as Array<TimeOff & { barber_name: string }>;
}

export function isBarberOff(barberId: number, date: string): boolean {
  return Boolean(db.prepare("SELECT 1 FROM time_off WHERE barber_id = ? AND date = ?").get(barberId, date));
}

export function addTimeOff(barberId: number, date: string, note: string): void {
  db.prepare("INSERT OR IGNORE INTO time_off (barber_id, date, note) VALUES (?, ?, ?)").run(barberId, date, note);
}

export function deleteTimeOff(id: number): void {
  db.prepare("DELETE FROM time_off WHERE id = ?").run(id);
}

/* ---------- Randevular ---------- */

const APPOINTMENT_SELECT = `
  SELECT a.*, b.name AS barber_name,
         COALESCE((SELECT GROUP_CONCAT(s.name, ', ') FROM appointment_services s WHERE s.appointment_id = a.id), '') AS services
  FROM appointments a JOIN barbers b ON b.id = a.barber_id`;

export function listBusyIntervals(barberId: number, date: string): Array<{ start_min: number; end_min: number }> {
  const placeholders = BLOCKING_STATUSES.map(() => "?").join(",");
  return db
    .prepare(
      `SELECT start_min, end_min FROM appointments
       WHERE barber_id = ? AND date = ? AND status IN (${placeholders})`,
    )
    .all(barberId, date, ...BLOCKING_STATUSES) as Array<{ start_min: number; end_min: number }>;
}

export function listAppointments(filter: {
  from?: string;
  to?: string;
  status?: AppointmentStatus | "active";
  barberId?: number;
}): Appointment[] {
  const where: string[] = [];
  const params: Array<string | number> = [];
  if (filter.from) {
    where.push("a.date >= ?");
    params.push(filter.from);
  }
  if (filter.to) {
    where.push("a.date <= ?");
    params.push(filter.to);
  }
  if (filter.status === "active") {
    where.push("a.status IN ('pending','confirmed')");
  } else if (filter.status) {
    where.push("a.status = ?");
    params.push(filter.status);
  }
  if (filter.barberId) {
    where.push("a.barber_id = ?");
    params.push(filter.barberId);
  }
  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  return db.prepare(`${APPOINTMENT_SELECT} ${clause} ORDER BY a.date, a.start_min`).all(...params) as Appointment[];
}

export function getAppointmentByCode(code: string): Appointment | undefined {
  return db.prepare(`${APPOINTMENT_SELECT} WHERE a.code = ?`).get(code) as Appointment | undefined;
}

export function setAppointmentStatus(id: number, status: AppointmentStatus): void {
  db.prepare("UPDATE appointments SET status = ? WHERE id = ?").run(status, id);
}

export function countAppointments(status: AppointmentStatus, fromDate?: string): number {
  const row = fromDate
    ? db.prepare("SELECT COUNT(*) AS count FROM appointments WHERE status = ? AND date >= ?").get(status, fromDate)
    : db.prepare("SELECT COUNT(*) AS count FROM appointments WHERE status = ?").get(status);
  return (row as { count: number }).count;
}

export function revenueBetween(from: string, to: string): number {
  const row = db
    .prepare(
      "SELECT COALESCE(SUM(total_price), 0) AS total FROM appointments WHERE status = 'completed' AND date BETWEEN ? AND ?",
    )
    .get(from, to) as { total: number };
  return row.total;
}

/* ---------- Instagram ---------- */

export function listInstagramPosts(): InstagramPost[] {
  return db.prepare("SELECT * FROM instagram_posts ORDER BY sort_order, id DESC").all() as InstagramPost[];
}

export function addInstagramPost(url: string, caption: string): void {
  db.prepare("INSERT OR IGNORE INTO instagram_posts (url, caption) VALUES (?, ?)").run(url, caption);
}

export function deleteInstagramPost(id: number): void {
  db.prepare("DELETE FROM instagram_posts WHERE id = ?").run(id);
}
