import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "الخصوصية" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl space-y-5 px-4 py-10 leading-relaxed">
      <h1 className="text-3xl font-black">سياسة الخصوصية</h1>
      <p className="text-[var(--ink-soft)]">فاهم من AL-MO. الصفحة دي بتقولك إيه اللي بنحفظه وليه.</p>

      <h2 className="pt-2 text-xl font-black">اللي بنحفظه</h2>
      <ul className="list-disc space-y-1 ps-6">
        <li>الإيميل أو حساب جوجل اللي سجلت بيه.</li>
        <li>اسمك. وبيظهر لباقي الطلاب في لوحة الترتيب.</li>
        <li>تقدمك: الكلمات اللي اتعلمتها، إجاباتك، نقاطك ونتيجة اختبار المستوى.</li>
        <li>رقم ولي الأمر، لو انت كتبته ووافقت. الرقم بيشوفه المعلّم بس، ومش بيظهر لأي طالب.</li>
      </ul>

      <h2 className="pt-2 text-xl font-black">ليه</h2>
      <p>عشان نظبط مراجعاتك وخطتك، ونعمل لوحة الترتيب، ونبعت تقرير أسبوعي لولي أمرك لو وافقت. مش بنبيع بياناتك ومش بنعرض إعلانات.</p>

      <h2 className="pt-2 text-xl font-black">الصوت</h2>
      <p>لو استخدمت النطق، المتصفح بتاعك هو اللي بيحوّل الصوت لنص. إحنا مش بنسجّل صوتك ومش بنحفظه.</p>

      <h2 className="pt-2 text-xl font-black">حقوقك</h2>
      <ul className="list-disc space-y-1 ps-6">
        <li>تمسح رقم ولي الأمر في أي وقت من صفحة "المزيد".</li>
        <li>تحذف حسابك وكل بياناتك نهائي من نفس الصفحة.</li>
        <li>تطلب إخفاء اسمك من لوحة الترتيب بإنك تكلم المعلّم.</li>
      </ul>

      <h2 className="pt-2 text-xl font-black">الحماية</h2>
      <p>البيانات متخزنة في قاعدة بيانات محمية، وكل طالب بيشوف بياناته هو بس. الاتصال كله مشفّر.</p>

      <p className="pt-4">
        <Link href="/login" className="font-black text-[var(--primary)]">
          رجوع
        </Link>
      </p>
    </main>
  );
}
