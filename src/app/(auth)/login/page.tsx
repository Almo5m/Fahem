import type { Metadata } from "next";
import { safeNext } from "@/lib/safe-next";
import { AuthForms } from "./auth-forms";

export const metadata: Metadata = { title: "ادخل" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-md content-center gap-8 px-4 py-10">
      <header className="space-y-3">
        <p className="text-5xl font-black tracking-tight text-[var(--primary)]">فاهم</p>
        <p className="max-w-[26ch] text-lg font-semibold leading-snug text-[var(--ink)]">الكلمة اللي ليها موقف، عمرها ما بتتنسي.</p>
      </header>
      {error === "auth" ? (
        <p role="alert" className="rounded-2xl bg-[var(--bad-soft)] px-4 py-3 text-sm font-semibold text-[var(--bad)]">
          الدخول ماكملش. جرّب تاني.
        </p>
      ) : null}
      <section className="card p-5">
        <AuthForms next={safeNext(next)} />
      </section>
    </main>
  );
}
