"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/panel", label: "Genel Bakış" },
  { href: "/panel/randevular", label: "Randevular" },
  { href: "/panel/hizmetler", label: "Hizmetler & Fiyatlar" },
  { href: "/panel/ekip", label: "Ekip & Çalışma Saatleri" },
  { href: "/panel/instagram", label: "Instagram Videoları" },
  { href: "/panel/ayarlar", label: "İşletme Ayarları" },
];

export function PanelNav({ pendingCount }: { pendingCount: number }) {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col">
      {ITEMS.map((item) => {
        const active = item.href === "/panel" ? pathname === "/panel" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex shrink-0 items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
              active ? "bg-gold text-white" : "text-cream/80 hover:bg-graphite"
            }`}
          >
            {item.label}
            {item.href === "/panel/randevular" && pendingCount > 0 && (
              <span className={`rounded-full px-2 text-xs font-bold ${active ? "bg-ink text-gold" : "bg-gold text-white"}`}>
                {pendingCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
