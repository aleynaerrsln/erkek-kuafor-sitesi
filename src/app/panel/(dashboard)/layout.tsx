import type { Metadata } from "next";
import Link from "next/link";
import { IconScissors } from "@/components/icons";
import { PanelNav } from "@/components/panel/panel-nav";
import { requireAdmin } from "@/lib/auth";
import { countAppointments, getSettings } from "@/lib/data";
import { shopNow } from "@/lib/time";
import { logout } from "../actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kuaför Paneli", robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const settings = getSettings();
  const pending = countAppointments("pending", shopNow().date);

  return (
    <div className="theme-dark min-h-svh bg-ink lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-line bg-coal p-4 lg:sticky lg:top-0 lg:h-svh lg:border-r lg:border-b-0 lg:p-6">
        <div className="flex items-center justify-between lg:block">
          <Link href="/panel" className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full border border-gold/60 text-gold">
              <IconScissors className="size-4" />
            </span>
            <span>
              <span className="block font-display text-lg leading-none font-semibold">{settings.business_name}</span>
              <span className="text-[0.6rem] tracking-[0.3em] text-gold uppercase">Panel</span>
            </span>
          </Link>
          <div className="flex gap-2 lg:hidden">
            <Link href="/" target="_blank" className="rounded-full border border-line px-3 py-1.5 text-xs">Site</Link>
            <form action={logout}>
              <button className="rounded-full border border-line px-3 py-1.5 text-xs">Çıkış</button>
            </form>
          </div>
        </div>
        <div className="mt-4 lg:mt-10">
          <PanelNav pendingCount={pending} />
        </div>
        <div className="mt-10 hidden space-y-2 lg:block">
          <Link href="/" target="_blank" className="block rounded-xl px-4 py-2 text-sm text-muted hover:text-gold">
            Siteyi görüntüle ↗
          </Link>
          <form action={logout}>
            <button className="w-full rounded-xl px-4 py-2 text-left text-sm text-muted hover:text-red-300">Çıkış yap</button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-8 lg:p-10">{children}</main>
    </div>
  );
}
