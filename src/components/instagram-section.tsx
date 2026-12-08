import Image from "next/image";
import type { InstagramPost } from "@/lib/data";
import { GALLERY } from "@/lib/content";
import { instagramEmbedUrl, instagramUrl } from "@/lib/links";
import { IconInstagram, IconPlay } from "./icons";

/**
 * Panelden eklenen Instagram gönderi/reel'lerini gömülü gösterir.
 * Henüz gönderi eklenmemişse galeri fotoğraflarıyla profile yönlendiren bir ızgara gösterir.
 */
export function InstagramFeed({ posts, handle, limit }: { posts: InstagramPost[]; handle: string; limit?: number }) {
  const shown = (limit ? posts.slice(0, limit) : posts)
    .map((post) => ({ ...post, embed: instagramEmbedUrl(post.url) }))
    .filter((post) => post.embed);

  if (shown.length > 0) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((post) => (
          <div key={post.id} className="overflow-hidden rounded-2xl border border-line bg-white">
            <iframe
              src={post.embed!}
              title={post.caption || "Instagram gönderisi"}
              loading="lazy"
              className="h-[620px] w-full"
              allow="encrypted-media; picture-in-picture"
            />
          </div>
        ))}
      </div>
    );
  }

  const profile = instagramUrl(handle);
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {GALLERY.slice(0, limit ?? 8).map((photo, index) => (
        <a
          key={photo.src}
          href={profile}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-line"
          aria-label={`Instagram'da izle: ${photo.alt}`}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover transition duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-ink/20 transition group-hover:bg-ink/60" />
          <span className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-ink/60 text-cream backdrop-blur">
            {index % 2 === 0 ? <IconPlay className="size-3.5" /> : <IconInstagram className="size-4" />}
          </span>
          <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100">
            <span className="flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-xs font-bold text-white">
              <IconInstagram className="size-4" /> Instagram&apos;da izle
            </span>
          </span>
        </a>
      ))}
    </div>
  );
}
