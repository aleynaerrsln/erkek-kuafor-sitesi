import Link from "next/link";
import type { Service } from "@/lib/data";
import { formatDuration, formatPrice } from "@/lib/time";

/** Klasik berber "menü tahtası" görünümünde fiyat listesi. */
export function ServiceMenu({ services, columns = 1 }: { services: Service[]; columns?: 1 | 2 }) {
  return (
    <ul className={`grid gap-x-16 gap-y-2 ${columns === 2 ? "lg:grid-cols-2" : ""}`}>
      {services.map((service) => (
        <li key={service.id}>
          <Link
            href={`/randevu?hizmet=${service.id}`}
            className="group -mx-4 block rounded-xl px-4 py-5 transition hover:bg-graphite"
          >
            <div className="flex items-baseline gap-4">
              <h3 className="font-display text-xl font-semibold transition group-hover:text-gold">{service.name}</h3>
              <span className="flex-1 translate-y-[-4px] border-b border-dashed border-line" />
              <span className="font-display text-xl font-semibold text-gold">{formatPrice(service.price)}</span>
            </div>
            <div className="mt-1.5 flex items-start justify-between gap-6">
              <p className="text-sm leading-relaxed text-muted">{service.description}</p>
              <span className="shrink-0 text-xs font-semibold tracking-wider text-muted uppercase">
                {formatDuration(service.duration_min)}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
