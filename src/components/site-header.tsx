"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { IconClose, IconMenu, IconScissors } from "./icons";

const NAV = [
  { href: "/", label: "Ana Sayfa" },
  { href: "/hizmetler", label: "Hizmetler & Fiyatlar" },
  { href: "/ekibimiz", label: "Ekibimiz" },
  { href: "/galeri", label: "Galeri" },
  { href: "/iletisim", label: "İletişim" },
];

export function SiteHeader({ name, tagline }: { name: string; tagline: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const transparent = pathname === "/" && !scrolled && !open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={`theme-dark fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        transparent ? "bg-transparent py-6" : "border-b border-line/70 bg-ink/95 py-3 shadow-lg shadow-black/10 backdrop-blur-md"
      }`}
    >
      <div className="container-x flex items-center justify-between gap-6">
        <Link href="/" className="group flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="grid size-10 place-items-center rounded-full border border-gold/60 text-gold transition group-hover:bg-gold group-hover:text-white">
            <IconScissors className="size-5" />
          </span>
          <span className="leading-none">
            <span className="block font-display text-xl font-semibold tracking-wide">{name}</span>
            <span className="mt-1 block text-[0.6rem] tracking-[0.35em] text-gold uppercase">{tagline}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Ana menü">
          {NAV.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative text-sm font-medium tracking-wide transition hover:text-gold ${
                  active ? "text-gold" : "text-cream/85"
                }`}
              >
                {item.label}
                {active && <span className="absolute -bottom-2 left-0 h-px w-full bg-gold" />}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/randevu" className="btn-gold hidden !px-6 !py-3 sm:inline-flex">
            Randevu Al
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border border-line text-cream lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={open}
          >
            {open ? <IconClose className="size-5" /> : <IconMenu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-x-0 top-[68px] bottom-0 overflow-y-auto bg-ink px-5 pt-8 pb-12 lg:hidden">
          <nav className="flex flex-col" aria-label="Mobil menü">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-line py-5 font-display text-2xl text-cream transition hover:text-gold"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link href="/randevu" onClick={() => setOpen(false)} className="btn-gold mt-10 w-full">
            Online Randevu Al
          </Link>
        </div>
      )}
    </header>
  );
}
