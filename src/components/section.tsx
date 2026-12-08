import Image from "next/image";
import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
}: {
  eyebrow: string;
  title: ReactNode;
  text?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="mt-5 font-display text-4xl leading-tight font-semibold text-balance sm:text-5xl">{title}</h2>
      {text && <p className="mt-5 text-base leading-relaxed text-muted">{text}</p>}
    </div>
  );
}

/** Alt sayfaların üst bandı. */
export function PageHero({ eyebrow, title, text, image }: { eyebrow: string; title: string; text?: string; image: string }) {
  return (
    <section className="theme-dark relative isolate mb-20 overflow-hidden bg-ink pt-40 pb-20 sm:mb-24 sm:pt-48 sm:pb-28">
      <Image src={image} alt="" fill priority sizes="100vw" className="-z-20 object-cover opacity-40" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/80 via-ink/60 to-ink/90" />
      <div className="container-x animate-fade-up">
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="mt-5 max-w-3xl font-display text-5xl leading-[1.05] font-semibold text-balance sm:text-6xl">
          {title}
        </h1>
        {text && <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream/75">{text}</p>}
      </div>
    </section>
  );
}
