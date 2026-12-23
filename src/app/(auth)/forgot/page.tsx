import type { Metadata } from "next";
import { ForgotForm } from "./forgot-form";

export const metadata: Metadata = { title: "نسيت كلمة السر" };

export default function ForgotPage() {
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-md content-center gap-6 px-4 py-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-black">نسيت كلمة السر؟</h1>
        <p className="text-[var(--ink-soft)]">اكتب إيميلك وهنبعتلك رابط تختار بيه كلمة سر جديدة.</p>
      </header>
      <section className="card p-5">
        <ForgotForm />
      </section>
    </main>
  );
}
