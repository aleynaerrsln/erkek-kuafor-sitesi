import { whatsappUrl } from "@/lib/links";
import { IconWhatsApp } from "./icons";

export function WhatsAppFab({ number }: { number: string }) {
  return (
    <a
      href={whatsappUrl(number, "Merhaba, randevu hakkında bilgi almak istiyorum.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp ile yazın"
      className="fixed right-5 bottom-5 z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/40 transition hover:scale-105"
    >
      <IconWhatsApp className="size-7" />
    </a>
  );
}
