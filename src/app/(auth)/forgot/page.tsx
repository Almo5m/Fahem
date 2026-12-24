import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth-layout";
import { ForgotForm } from "./forgot-form";

export const metadata: Metadata = { title: "نسيت كلمة السر" };

export default function ForgotPage() {
  return (
    <AuthLayout title="نسيت كلمة السر؟" subtitle="اكتب إيميلك وهنبعتلك رابط تختار بيه كلمة سر جديدة.">
      <section className="card p-5">
        <ForgotForm />
      </section>
    </AuthLayout>
  );
}
