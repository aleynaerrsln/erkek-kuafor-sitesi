import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppFab } from "@/components/whatsapp-fab";
import { getSettings } from "@/lib/data";

// İçerik (fiyatlar, ekip, ayarlar) panelden değiştiği için her istekte güncel veri okunur.
export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const s = getSettings();
  return {
    title: { default: `${s.business_name} | Erkek Kuaförü & Berber`, template: `%s | ${s.business_name}` },
  };
}

export default function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = getSettings();
  return (
    <>
      <SiteHeader name={settings.business_name} tagline={settings.business_tagline} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
      <WhatsAppFab number={settings.whatsapp} />
    </>
  );
}
