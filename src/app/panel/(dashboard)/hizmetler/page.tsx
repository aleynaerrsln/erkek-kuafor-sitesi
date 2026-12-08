import { removeService, upsertService } from "@/app/panel/actions";
import { ActionForm } from "@/components/panel/action-form";
import { ConfirmButton } from "@/components/panel/confirm-button";
import { listServices, type Service } from "@/lib/data";

function ServiceFields({ service }: { service?: Service }) {
  const key = service?.id ?? "new";
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
      {service && <input type="hidden" name="id" value={service.id} />}
      <div className="xl:col-span-2">
        <label className="label" htmlFor={`name-${key}`}>Hizmet adı</label>
        <input className="input" id={`name-${key}`} name="name" required defaultValue={service?.name} />
      </div>
      <div>
        <label className="label" htmlFor={`cat-${key}`}>Kategori</label>
        <input className="input" id={`cat-${key}`} name="category" required list="categories" defaultValue={service?.category ?? "Saç"} />
      </div>
      <div>
        <label className="label" htmlFor={`price-${key}`}>Fiyat (₺)</label>
        <input className="input" id={`price-${key}`} name="price" type="number" min={0} required defaultValue={service?.price} />
      </div>
      <div>
        <label className="label" htmlFor={`dur-${key}`}>Süre (dk)</label>
        <input className="input" id={`dur-${key}`} name="duration_min" type="number" min={5} max={480} step={5} required defaultValue={service?.duration_min ?? 30} />
      </div>
      <div>
        <label className="label" htmlFor={`order-${key}`}>Sıra</label>
        <input className="input" id={`order-${key}`} name="sort_order" type="number" defaultValue={service?.sort_order ?? 0} />
      </div>
      <div className="sm:col-span-2 xl:col-span-5">
        <label className="label" htmlFor={`desc-${key}`}>Açıklama</label>
        <input className="input" id={`desc-${key}`} name="description" defaultValue={service?.description} />
      </div>
      <label className="flex items-center gap-3 self-end pb-3 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={service ? service.is_active === 1 : true} className="size-4 accent-[#c9a35b]" />
        Sitede göster
      </label>
    </div>
  );
}

export default function ServicesAdminPage() {
  const services = listServices({ includeInactive: true });
  const categories = [...new Set(services.map((s) => s.category))];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="font-display text-4xl font-semibold">Hizmetler & Fiyatlar</h1>
        <p className="mt-2 text-sm text-muted">Fiyat veya süreyi değiştirip &quot;Kaydet&quot;e basın; site anında güncellenir.</p>
      </header>
      <datalist id="categories">
        {categories.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>

      <section className="card border-gold/40 p-6">
        <h2 className="mb-5 font-display text-2xl font-semibold">Yeni hizmet ekle</h2>
        <ActionForm action={upsertService} submitLabel="Ekle" resetOnSuccess>
          <ServiceFields />
        </ActionForm>
      </section>

      <section className="space-y-4">
        {services.map((service) => (
          <div key={service.id} className={`card p-6 ${service.is_active ? "" : "opacity-60"}`}>
            <ActionForm action={upsertService}>
              <ServiceFields service={service} />
            </ActionForm>
            <form action={removeService} className="mt-3 flex justify-end">
              <input type="hidden" name="id" value={service.id} />
              <ConfirmButton label="Sil" />
            </form>
          </div>
        ))}
      </section>
    </div>
  );
}
