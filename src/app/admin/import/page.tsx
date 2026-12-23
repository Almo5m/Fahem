import type { Metadata } from "next";
import { ImportForm } from "./import-form";

export const metadata: Metadata = { title: "استيراد كلمات" };

export default function AdminImport() {
  return (
    <main className="space-y-4">
      <p className="text-sm text-[var(--ink-soft)]">الصق JSON لوحدة واحدة (صف وترم ووحدة ودروس). الكلمات الجديدة بتدخل المراجعة ومش بتظهر للطلاب غير بعد ما تنشرها.</p>
      <ImportForm />
    </main>
  );
}
