import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Basit ve güvenli tek kullanıcılı panel girişi:
 * şifre .env dosyasındaki ADMIN_PASSWORD ile karşılaştırılır,
 * oturum HMAC ile imzalanmış, httpOnly bir çerezde tutulur.
 */
const COOKIE_NAME = "panel_session";
const SESSION_HOURS = 12;

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET en az 32 karakter olmalı (.env.local).");
  return value;
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function checkPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("ADMIN_PASSWORD tanımlı değil (.env.local).");
  return safeEqual(password, expected);
}

export async function createSession(): Promise<void> {
  const expires = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const payload = String(expires);
  const store = await cookies();
  store.set(COOKIE_NAME, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expires),
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE_NAME);
}

export async function isAuthenticated(): Promise<boolean> {
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return false;
  return Number(payload) > Date.now();
}

/** Panel sayfalarında ve panel işlemlerinde çağrılır; giriş yoksa giriş sayfasına yönlendirir. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAuthenticated())) redirect("/panel/giris");
}

/* Kaba kuvvet denemelerine karşı basit, bellek içi sınırlama (IP başına 15 dakikada 5 hatalı deneme). */
const attempts = new Map<string, { count: number; resetAt: number }>();

export function isRateLimited(key: string): boolean {
  const entry = attempts.get(key);
  return Boolean(entry && entry.resetAt > Date.now() && entry.count >= 5);
}

export function recordFailedAttempt(key: string): void {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) attempts.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
  else entry.count++;
}

export function clearAttempts(key: string): void {
  attempts.delete(key);
}
