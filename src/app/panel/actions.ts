"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  checkPassword,
  clearAttempts,
  createSession,
  destroySession,
  isRateLimited,
  recordFailedAttempt,
  requireAdmin,
} from "@/lib/auth";
import { createBooking } from "@/lib/booking";
import {
  addInstagramPost,
  addTimeOff,
  deleteInstagramPost,
  deleteOrDeactivateBarber,
  deleteService,
  deleteTimeOff,
  replaceWorkingHours,
  saveBarber,
  saveService,
  setAppointmentStatus,
  updateSettings,
  type AppointmentStatus,
} from "@/lib/data";
import { DEFAULT_SETTINGS } from "@/lib/seed";
import { instagramEmbedUrl } from "@/lib/links";
import { isValidDateString, timeToMinutes } from "@/lib/time";

export type PanelState = { error?: string; success?: string };

const text = (fd: FormData, key: string, max = 500) => String(fd.get(key) ?? "").trim().slice(0, max);
const int = (fd: FormData, key: string, fallback = 0) => {
  const n = Number(fd.get(key));
  return Number.isFinite(n) ? Math.round(n) : fallback;
};

/** Panel verisi değişince sitenin tamamı güncel veriyle yeniden çizilsin. */
function refreshSite() {
  revalidatePath("/", "layout");
}

/* ---------- Giriş / çıkış ---------- */

export async function login(_prev: PanelState, formData: FormData): Promise<PanelState> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  if (isRateLimited(ip)) return { error: "Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin." };

  if (!checkPassword(String(formData.get("password") ?? ""))) {
    recordFailedAttempt(ip);
    return { error: "Şifre hatalı." };
  }
  clearAttempts(ip);
  await createSession();
  redirect("/panel");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/panel/giris");
}

/* ---------- Randevular ---------- */

const STATUSES: AppointmentStatus[] = ["pending", "confirmed", "cancelled", "completed", "no_show"];

export async function changeAppointmentStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const status = String(formData.get("status")) as AppointmentStatus;
  if (!STATUSES.includes(status)) return;
  setAppointmentStatus(int(formData, "id"), status);
  refreshSite();
}

export async function createPanelAppointment(_prev: PanelState, formData: FormData): Promise<PanelState> {
  await requireAdmin();
  const start = timeToMinutes(text(formData, "time", 5));
  if (start === null) return { error: "Saat geçersiz." };
  const result = createBooking({
    serviceIds: formData.getAll("serviceIds").map(Number),
    barberId: int(formData, "barberId") || null,
    date: text(formData, "date", 10),
    startMin: start,
    customerName: text(formData, "name", 80),
    customerPhone: text(formData, "phone", 20),
    note: text(formData, "note", 300),
    source: "panel",
  });
  if (!result.ok) return { error: result.error };
  refreshSite();
  return { success: `Randevu oluşturuldu (kod: ${result.code}).` };
}

/* ---------- Hizmetler ---------- */

export async function upsertService(_prev: PanelState, formData: FormData): Promise<PanelState> {
  await requireAdmin();
  const name = text(formData, "name", 80);
  const category = text(formData, "category", 40);
  const duration = int(formData, "duration_min");
  const price = int(formData, "price", -1);
  if (!name || !category) return { error: "Hizmet adı ve kategori zorunlu." };
  if (duration < 5 || duration > 480) return { error: "Süre 5 ile 480 dakika arasında olmalı." };
  if (price < 0) return { error: "Fiyat geçersiz." };

  saveService({
    id: int(formData, "id") || undefined,
    name,
    category,
    description: text(formData, "description", 300),
    duration_min: duration,
    price,
    is_active: formData.get("is_active") === "on" ? 1 : 0,
    sort_order: int(formData, "sort_order"),
  });
  refreshSite();
  return { success: "Kaydedildi." };
}

export async function removeService(formData: FormData): Promise<void> {
  await requireAdmin();
  deleteService(int(formData, "id"));
  refreshSite();
}

/* ---------- Ekip ---------- */

export async function upsertBarber(_prev: PanelState, formData: FormData): Promise<PanelState> {
  await requireAdmin();
  const name = text(formData, "name", 60);
  if (!name) return { error: "Berber adı zorunlu." };
  const photo = text(formData, "photo_url", 500);
  if (photo && !/^https:\/\//.test(photo) && !photo.startsWith("/")) {
    return { error: "Fotoğraf adresi https:// ile başlamalı." };
  }

  const id = saveBarber({
    id: int(formData, "id") || undefined,
    name,
    title: text(formData, "title", 60),
    bio: text(formData, "bio", 300),
    photo_url: photo,
    instagram: text(formData, "instagram", 60).replace(/^@/, ""),
    is_active: formData.get("is_active") === "on" ? 1 : 0,
    sort_order: int(formData, "sort_order"),
  });

  const hours = [];
  for (let weekday = 0; weekday <= 6; weekday++) {
    if (formData.get(`day_${weekday}`) !== "on") continue;
    const start = timeToMinutes(text(formData, `start_${weekday}`, 5));
    const end = timeToMinutes(text(formData, `end_${weekday}`, 5));
    if (start === null || end === null || end <= start) {
      return { error: "Çalışma saatlerinde bitiş, başlangıçtan sonra olmalı." };
    }
    hours.push({ weekday, start_min: start, end_min: end });
  }
  replaceWorkingHours(id, hours);
  refreshSite();
  return { success: "Kaydedildi." };
}

export async function removeBarber(formData: FormData): Promise<void> {
  await requireAdmin();
  deleteOrDeactivateBarber(int(formData, "id"));
  refreshSite();
}

export async function createTimeOff(_prev: PanelState, formData: FormData): Promise<PanelState> {
  await requireAdmin();
  const date = text(formData, "date", 10);
  if (!isValidDateString(date)) return { error: "Tarih geçersiz." };
  addTimeOff(int(formData, "barberId"), date, text(formData, "note", 100));
  refreshSite();
  return { success: "İzin günü eklendi." };
}

export async function removeTimeOff(formData: FormData): Promise<void> {
  await requireAdmin();
  deleteTimeOff(int(formData, "id"));
  refreshSite();
}

/* ---------- Instagram ---------- */

export async function createInstagramPost(_prev: PanelState, formData: FormData): Promise<PanelState> {
  await requireAdmin();
  const url = text(formData, "url", 300);
  if (!instagramEmbedUrl(url)) {
    return { error: "Geçerli bir Instagram gönderi veya reel bağlantısı girin (instagram.com/reel/... ya da /p/...)." };
  }
  addInstagramPost(url, text(formData, "caption", 120));
  refreshSite();
  return { success: "Gönderi eklendi." };
}

export async function removeInstagramPost(formData: FormData): Promise<void> {
  await requireAdmin();
  deleteInstagramPost(int(formData, "id"));
  refreshSite();
}

/* ---------- Ayarlar ---------- */

export async function saveSettings(_prev: PanelState, formData: FormData): Promise<PanelState> {
  await requireAdmin();
  const values: Record<string, string> = {};
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    if (key === "auto_confirm") values[key] = formData.get(key) === "on" ? "1" : "0";
    else if (formData.has(key)) values[key] = text(formData, key, 400);
  }
  if (!values.business_name) return { error: "İşletme adı boş olamaz." };
  values.instagram = (values.instagram ?? "").replace(/^@/, "");
  values.whatsapp = (values.whatsapp ?? "").replace(/\D/g, "");
  updateSettings(values);
  refreshSite();
  return { success: "Ayarlar kaydedildi." };
}
