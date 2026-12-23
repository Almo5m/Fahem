import type { Metadata } from "next";
import { requireProfile } from "@/lib/session";
import { ResetForm } from "./reset-form";

export const metadata: Metadata = { title: "كلمة سر جديدة" };

export default async function ResetPasswordPage() {
  await requireProfile();
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-md content-center gap-6 px-4 py-10">
      <h1 className="text-3xl font-black">اختار كلمة سر جديدة</h1>
      <section className="card p-5">
        <ResetForm />
      </section>
    </main>
  );
}
