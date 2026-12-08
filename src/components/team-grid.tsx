import Image from "next/image";
import Link from "next/link";
import type { Barber } from "@/lib/data";
import { instagramUrl } from "@/lib/links";
import { IconInstagram } from "./icons";

export function TeamGrid({ barbers }: { barbers: Barber[] }) {
  return (
    <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {barbers.map((barber) => (
        <article key={barber.id} className="group">
          <div className="theme-dark relative aspect-[4/5] overflow-hidden rounded-2xl bg-graphite shadow-md">
            {barber.photo_url ? (
              <Image
                src={barber.photo_url}
                alt={barber.name}
                fill
                unoptimized={!barber.photo_url.startsWith("https://images.unsplash.com/")}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
              />
            ) : (
              <div className="grid h-full place-items-center font-display text-6xl text-gold/40">
                {barber.name.charAt(0)}
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.25em] text-gold uppercase">{barber.title}</p>
                <h3 className="mt-2 font-display text-3xl font-semibold">{barber.name}</h3>
              </div>
              {barber.instagram && (
                <a
                  href={instagramUrl(barber.instagram)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${barber.name} Instagram`}
                  className="grid size-10 shrink-0 place-items-center rounded-full border border-cream/30 transition hover:border-gold hover:text-gold"
                >
                  <IconInstagram className="size-5" />
                </a>
              )}
            </div>
          </div>
          {barber.bio && <p className="mt-5 text-sm leading-relaxed text-muted">{barber.bio}</p>}
          <Link
            href={`/randevu?berber=${barber.id}`}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-gold hover:text-gold-soft"
          >
            {barber.name.split(" ")[0]} ile randevu al →
          </Link>
        </article>
      ))}
    </div>
  );
}
