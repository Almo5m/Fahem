import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "شروط الاستخدام" };

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 py-10 leading-relaxed">
      <h1 className="text-3xl font-black">شروط الاستخدام</h1>
      <ul className="list-disc space-y-2 ps-6">
        <li>فاهم أداة لمساعدتك تتعلم كلمات إنجليزي. مش بديل عن المدرسة أو المعلّم، ومفيش ضمان لدرجة معينة في الامتحان.</li>
        <li>حسابك ليك انت بس. متشاركش الباسورد، وكل اللي يحصل من حسابك مسؤوليتك.</li>
        <li>النقاط بتتحسب على أول محاولة بس. أي محاولة لخداع النظام أو سحب المحتوى بشكل آلي ممكن توقف الحساب.</li>
        <li>محتوى التطبيق (الكلمات والمواقف والتصميم) ملك AL-MO ومحفوظ الحقوق. ممنوع نسخه أو إعادة نشره.</li>
        <li>ممكن نغيّر أو نوقف أي ميزة، وهنحاول نبلّغك بأي تغيير مهم.</li>
        <li>اسمك بيظهر في لوحة الترتيب، فاكتب اسم مناسب.</li>
      </ul>
      <p>
        بياناتك بتتعامل زي ما هو مكتوب في{" "}
        <Link href="/privacy" className="font-black text-[var(--primary)]">
          الخصوصية
        </Link>
        .
      </p>
      <p>
        <Link href="/login" className="font-black text-[var(--primary)]">
          رجوع
        </Link>
      </p>
    </main>
  );
}
