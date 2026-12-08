import { NextResponse, type NextRequest } from "next/server";
import { getAvailableSlots, getAvailableSlotsAnyBarber } from "@/lib/booking";
import { getServicesByIds } from "@/lib/data";

/**
 * GET /api/slots?date=2026-12-10&barber=1|any&services=1,2
 * Süre istemciden alınmaz; seçilen hizmetlerden sunucuda hesaplanır.
 */
export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const date = params.get("date") ?? "";
  const barber = params.get("barber") ?? "any";
  const ids = (params.get("services") ?? "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);

  const services = getServicesByIds([...new Set(ids)]);
  if (services.length === 0) return NextResponse.json({ slots: [] });
  const duration = services.reduce((sum, s) => sum + s.duration_min, 0);

  const slots =
    barber === "any" ? getAvailableSlotsAnyBarber(date, duration) : getAvailableSlots(Number(barber), date, duration);

  return NextResponse.json({ slots }, { headers: { "Cache-Control": "no-store" } });
}
