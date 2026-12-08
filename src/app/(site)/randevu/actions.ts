"use server";

import { redirect } from "next/navigation";
import { cancelBookingByCustomer, createBooking } from "@/lib/booking";

export type FormState = { error?: string; success?: string };

export async function bookAppointment(_prev: FormState, formData: FormData): Promise<FormState> {
  // Botlar için gizli alan: insanlar bunu doldurmaz.
  if (String(formData.get("website") ?? "")) return { error: "İstek reddedildi." };

  if (formData.get("kvkk") !== "on") {
    return { error: "Devam etmek için KVKK aydınlatma metnini onaylamanız gerekiyor." };
  }

  const barberRaw = String(formData.get("barberId") ?? "");
  const result = createBooking({
    serviceIds: String(formData.get("serviceIds") ?? "")
      .split(",")
      .map(Number),
    barberId: barberRaw === "any" ? null : Number(barberRaw) || null,
    date: String(formData.get("date") ?? ""),
    startMin: Number(formData.get("startMin")),
    customerName: String(formData.get("name") ?? ""),
    customerPhone: String(formData.get("phone") ?? ""),
    note: String(formData.get("note") ?? ""),
  });

  if (!result.ok) return { error: result.error };
  redirect(`/randevu/onay/${result.code}`);
}

export async function cancelAppointment(_prev: FormState, formData: FormData): Promise<FormState> {
  const result = cancelBookingByCustomer(String(formData.get("code") ?? ""), String(formData.get("phone") ?? ""));
  if (!result.ok) return { error: result.error };
  return { success: `${result.code} kodlu randevunuz iptal edildi. Görüşmek üzere!` };
}
