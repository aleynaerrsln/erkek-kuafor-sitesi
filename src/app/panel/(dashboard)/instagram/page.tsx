import { createInstagramPost, removeInstagramPost } from "@/app/panel/actions";
import { ActionForm } from "@/components/panel/action-form";
import { ConfirmButton } from "@/components/panel/confirm-button";
import { listInstagramPosts } from "@/lib/data";

export default function InstagramAdminPage() {
  const posts = listInstagramPosts();
  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-display text-4xl font-semibold">Instagram Videoları</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Instagram&apos;da bir reel veya gönderiyi açın, &quot;Bağlantıyı kopyala&quot; deyin ve buraya yapıştırın.
          Ana sayfada son 3 gönderi, Galeri sayfasında hepsi gösterilir. Gönderi eklenmemişse sitede fotoğraflar
          Instagram profilinize yönlendirir.
        </p>
      </header>

      <section className="card border-gold/40 p-6">
        <ActionForm action={createInstagramPost} submitLabel="Ekle" resetOnSuccess>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="ig-url">Gönderi bağlantısı</label>
              <input className="input" id="ig-url" name="url" required placeholder="https://www.instagram.com/reel/XXXXXXXX/" />
            </div>
            <div>
              <label className="label" htmlFor="ig-cap">Kısa açıklama</label>
              <input className="input" id="ig-cap" name="caption" placeholder="Örn. Skin fade dönüşümü" />
            </div>
          </div>
        </ActionForm>
      </section>

      {posts.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">Henüz gönderi eklenmedi.</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-coal">
          {posts.map((p) => (
            <li key={p.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-semibold">{p.caption || "Açıklamasız gönderi"}</p>
                <a href={p.url} target="_blank" rel="noopener noreferrer" className="block truncate text-sm text-gold hover:underline">
                  {p.url}
                </a>
              </div>
              <form action={removeInstagramPost}>
                <input type="hidden" name="id" value={p.id} />
                <ConfirmButton label="Kaldır" />
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
