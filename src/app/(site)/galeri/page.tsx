import type { Metadata } from "next";
import Image from "next/image";
import { IconInstagram } from "@/components/icons";
import { InstagramFeed } from "@/components/instagram-section";
import { PageHero, SectionHeading } from "@/components/section";
import { GALLERY, img } from "@/lib/content";
import { getSettings, listInstagramPosts } from "@/lib/data";
import { instagramUrl } from "@/lib/links";

export const metadata: Metadata = { title: "Galeri" };

export default function GalleryPage() {
  const settings = getSettings();
  const posts = listInstagramPosts();

  return (
    <>
      <PageHero
        eyebrow="Galeri"
        title="İşimiz, imzamızdır."
        text="Salonumuzdan kareler ve son çalışmalarımız."
        image={img("1599351431202-1e0f0137899a", 2000)}
      />

      <section className="pb-24">
        <div className="container-x columns-1 gap-4 sm:columns-2 lg:columns-3">
          {GALLERY.map((photo, index) => (
            <figure key={photo.src} className="group relative mb-4 break-inside-avoid overflow-hidden rounded-2xl border border-line">
              <Image
                src={photo.src}
                alt={photo.alt}
                width={900}
                height={index % 3 === 0 ? 1200 : index % 3 === 1 ? 900 : 1050}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 text-sm text-white opacity-0 transition group-hover:opacity-100">
                {photo.alt}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {posts.length > 0 && (
        <section className="theme-dark pattern-dark py-24">
          <div className="container-x">
            <SectionHeading eyebrow="Instagram" title="Videolarımız" />
            <div className="mt-12">
              <InstagramFeed posts={posts} handle={settings.instagram} />
            </div>
          </div>
        </section>
      )}

      <section className="py-20">
        <div className="container-x flex flex-col items-center gap-6 text-center">
          <p className="font-display text-3xl">Daha fazlası Instagram&apos;da</p>
          <a href={instagramUrl(settings.instagram)} target="_blank" rel="noopener noreferrer" className="btn-gold">
            <IconInstagram className="size-4" /> @{settings.instagram} hesabını takip et
          </a>
        </div>
      </section>
    </>
  );
}
