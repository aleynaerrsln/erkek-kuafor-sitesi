import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { IconScissors } from "@/components/icons";
import { isAuthenticated } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Panel Girişi", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await isAuthenticated()) redirect("/panel");
  return (
    <div className="theme-dark grid min-h-svh place-items-center bg-ink px-5">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-gold/60 text-gold">
            <IconScissors className="size-6" />
          </span>
          <h1 className="mt-6 font-display text-3xl font-semibold">Kuaför Paneli</h1>
          <p className="mt-2 text-sm text-muted">Randevuları ve siteyi yönetmek için giriş yapın.</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
