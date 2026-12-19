import type { Metadata } from "next";

export const metadata: Metadata = { title: "الإعداد" };

const KEYS = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY", "NEXT_PUBLIC_SITE_URL"];

export default function SetupPage() {
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-xl content-center gap-4 px-4 py-10">
      <h1 className="text-2xl font-black">لسه مفاتيح Supabase مش متضافة</h1>
      <p className="text-[var(--ink-soft)]">ضيف المتغيرات دي في ملف .env.local (أو في إعدادات Vercel) وشغّل التطبيق تاني:</p>
      <ul className="card ltr space-y-1 p-4 font-mono text-sm">
        {KEYS.map((key) => (
          <li key={key}>{key}</li>
        ))}
      </ul>
      <p className="text-sm text-[var(--ink-soft)]">وبعدها شغّل ملف supabase/schema.sql في محرر SQL. الخطوات كاملة في README.</p>
    </main>
  );
}
