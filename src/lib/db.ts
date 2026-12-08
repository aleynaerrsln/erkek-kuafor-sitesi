import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { seedDatabase } from "./seed";

/**
 * Tek bir SQLite bağlantısı (Node.js'in yerleşik `node:sqlite` modülü).
 * Geliştirme sırasında sıcak yeniden yüklemede bağlantı çoğalmasın diye
 * globalThis üzerinde saklanır.
 */
const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS services (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT    NOT NULL,
  category     TEXT    NOT NULL,
  description  TEXT    NOT NULL DEFAULT '',
  duration_min INTEGER NOT NULL CHECK (duration_min > 0),
  price        INTEGER NOT NULL CHECK (price >= 0),
  is_active    INTEGER NOT NULL DEFAULT 1,
  sort_order   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS barbers (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  title      TEXT    NOT NULL DEFAULT '',
  bio        TEXT    NOT NULL DEFAULT '',
  photo_url  TEXT    NOT NULL DEFAULT '',
  instagram  TEXT    NOT NULL DEFAULT '',
  is_active  INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- Satır yoksa berber o gün çalışmıyor demektir. weekday: 0 = Pazar ... 6 = Cumartesi
CREATE TABLE IF NOT EXISTS working_hours (
  barber_id INTEGER NOT NULL REFERENCES barbers(id) ON DELETE CASCADE,
  weekday   INTEGER NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  start_min INTEGER NOT NULL,
  end_min   INTEGER NOT NULL CHECK (end_min > start_min),
  PRIMARY KEY (barber_id, weekday)
);

CREATE TABLE IF NOT EXISTS time_off (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  barber_id INTEGER NOT NULL REFERENCES barbers(id) ON DELETE CASCADE,
  date      TEXT    NOT NULL,
  note      TEXT    NOT NULL DEFAULT '',
  UNIQUE (barber_id, date)
);

CREATE TABLE IF NOT EXISTS appointments (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  code           TEXT    NOT NULL UNIQUE,
  barber_id      INTEGER NOT NULL REFERENCES barbers(id),
  date           TEXT    NOT NULL,
  start_min      INTEGER NOT NULL,
  end_min        INTEGER NOT NULL,
  customer_name  TEXT    NOT NULL,
  customer_phone TEXT    NOT NULL,
  note           TEXT    NOT NULL DEFAULT '',
  total_price    INTEGER NOT NULL,
  status         TEXT    NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending','confirmed','cancelled','completed','no_show')),
  source         TEXT    NOT NULL DEFAULT 'online',
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_appointments_barber_date ON appointments (barber_id, date);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments (date);

-- Randevu anındaki hizmet adı/fiyatı saklanır; sonradan fiyat değişse de kayıt bozulmaz.
CREATE TABLE IF NOT EXISTS appointment_services (
  appointment_id INTEGER NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  service_id     INTEGER,
  name           TEXT    NOT NULL,
  price          INTEGER NOT NULL,
  duration_min   INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS instagram_posts (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  url        TEXT    NOT NULL UNIQUE,
  caption    TEXT    NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);
`;

function openDatabase(): DatabaseSync {
  const file = path.resolve(/*turbopackIgnore: true*/ process.env.DATABASE_PATH ?? "./data/kuafor.db");
  fs.mkdirSync(path.dirname(file), { recursive: true });

  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  db.exec(SCHEMA);
  seedDatabase(db);
  return db;
}

const globalForDb = globalThis as unknown as { __kuaforDb?: DatabaseSync };

export const db: DatabaseSync = globalForDb.__kuaforDb ?? openDatabase();
if (process.env.NODE_ENV !== "production") globalForDb.__kuaforDb = db;

/** Verilen işlevi tek bir yazma işlemi (transaction) içinde çalıştırır. */
export function transaction<T>(fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
