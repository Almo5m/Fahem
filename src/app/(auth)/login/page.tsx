import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth-layout";
import { safeNext } from "@/lib/safe-next";
import { AuthForms } from "./auth-forms";

export const metadata: Metadata = { title: "ادخل" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <AuthLayout title="أهلاً بيك" subtitle="ادخل أو اعمل حساب وكمّل مذاكرتك.">
      {error === "auth" ? (
        <p role="alert" className="rounded-2xl bg-[var(--bad-soft)] px-4 py-3 text-sm font-semibold text-[var(--bad)]">
          الدخول ماكملش. جرّب تاني.
        </p>
      ) : null}
      <section className="card p-5">
        <AuthForms next={safeNext(next)} />
      </section>
    </AuthLayout>
  );
}
