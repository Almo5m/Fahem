import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth-layout";
import { requireProfile } from "@/lib/session";
import { ResetForm } from "./reset-form";

export const metadata: Metadata = { title: "كلمة سر جديدة" };

export default async function ResetPasswordPage() {
  await requireProfile();
  return (
    <AuthLayout title="اختار كلمة سر جديدة">
      <section className="card p-5">
        <ResetForm />
      </section>
    </AuthLayout>
  );
}
