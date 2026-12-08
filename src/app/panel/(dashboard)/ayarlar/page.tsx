import { saveSettings } from "@/app/panel/actions";
import { ActionForm } from "@/components/panel/action-form";
import { getSettings } from "@/lib/data";

const FIELDS: Array<{ key: string; label: string; hint?: string; type?: string; wide?: boolean; textarea?: boolean }> = [
  { key: "business_name", label: "İşletme adı" },
  { key: "business_tagline", label: "Alt başlık", hint: "Logonun altında görünür" },
  { key: "phone", label: "Telefon" },
  { key: "whatsapp", label: "WhatsApp numarası", hint: "Ülke koduyla: 905xxxxxxxxx" },
  { key: "email", label: "E-posta", type: "email" },
  { key: "instagram", label: "Instagram kullanıcı adı" },
  { key: "address", label: "Adres", wide: true },
  { key: "map_query", label: "Harita araması", hint: "Google Haritalar'da işletmenin adı veya adresi", wide: true },
  { key: "hours_text", label: "Çalışma saatleri (sitede görünen metin)", wide: true, textarea: true },
  { key: "booking_days_ahead", label: "Kaç gün sonrasına randevu alınabilir", type: "number" },
  { key: "min_notice_min", label: "En az kaç dakika önceden", type: "number" },
];

export default function SettingsPage() {
  const s = getSettings();
  return (
    <div className="space-y-10">
      <h1 className="font-display text-4xl font-semibold">İşletme Ayarları</h1>
      <ActionForm action={saveSettings} className="card p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          {FIELDS.map((f) => (
            <div key={f.key} className={f.wide ? "sm:col-span-2" : ""}>
              <label className="label" htmlFor={f.key}>{f.label}</label>
              {f.textarea ? (
                <textarea className="input" id={f.key} name={f.key} rows={3} defaultValue={s[f.key]} />
              ) : (
                <input className="input" id={f.key} name={f.key} type={f.type ?? "text"} min={f.type === "number" ? 0 : undefined} defaultValue={s[f.key]} />
              )}
              {f.hint && <p className="mt-1 text-xs text-muted">{f.hint}</p>}
            </div>
          ))}
        </div>
        <label className="mt-6 flex items-start gap-3 text-sm">
          <input type="checkbox" name="auto_confirm" defaultChecked={s.auto_confirm === "1"} className="mt-0.5 size-4 accent-[#c9a35b]" />
          <span>
            <span className="font-semibold">Online randevuları otomatik onayla</span>
            <span className="block text-muted">Kapalıysa yeni randevular &quot;Onay bekliyor&quot; olarak düşer (saat yine de dolu görünür).</span>
          </span>
        </label>
      </ActionForm>
    </div>
  );
}
