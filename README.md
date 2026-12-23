# فاهم (Fahem)

تطبيق ويب (PWA) بيساعد طلاب ثانوي في مصر يتعلموا كلمات منهج الإنجليزي من خلال الموقف والمعنى، مش بالحفظ الأعمى. الصفوف التلاتة الثانوي، والمنهج متقسم صف ← ترم ← وحدة ← درس.

عملته أنا (معاذ، AL-MO) عشان الكلمة تتربط بموقف تفتكره، وبعدين تتراجع في مواعيد مظبوطة لحد ما تثبت.

## بيعمل إيه

- جلسة يومية 20 إلى 30 دقيقة: مراجعة، كلمات جديدة بموقف، اختبار قصير.
- تمارين ترجمة (عربي لإنجليزي والعكس)، اختيار من متعدد، سمع، ونطق اختياري.
- خطة أسبوعية: الطالب يختار عدد الكلمات، والتطبيق يوزعها على 6 أيام والجمعة راحة.
- الطالب يختار صفه، ويذاكر المنهج وحدة وحدة، ويختار يبدأ من أنهي وحدة.
- لوحة ترتيب أسبوعية وعامة لكل صف لوحده.
- مسار تقويمي (اختبار مستوى وكلمات A1 لـ B1) متبني بس مقفول دلوقتي من `src/lib/features.ts`.
- بو، الروبوت المرافق (three.js).
- لوحة إدارة: استيراد كلمات بـ JSON، مراجعة ونشر، تقرير أسبوعي لولي الأمر أنسخه وأبعته واتساب.

## التقنيات

Next.js 16 (App Router) + TypeScript + Tailwind v4 + Supabase + Vercel. عربي RTL، وضع فاتح وداكن.

## التشغيل

1. اعمل مشروع على Supabase، ونفّذ `supabase/schema.sql` في SQL Editor. لو المشروع كان شغال قبل المنهج، شغّل `supabase/migrations/002-word-enrichment.sql` و`003-curriculum.sql` وبعدهم دالة `leaderboard` من `schema.sql`. الكلمات بتتضاف من لوحة الأدمن عن طريق `/admin/import` (الصيغة في `docs/ai-import-prompt.md`).
2. انسخ `.env.example` لـ `.env.local` واملاه:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (سري، السيرفر بس، متحطوش في أي متغير NEXT_PUBLIC)
   - `NEXT_PUBLIC_SITE_URL`
3. في Supabase: Authentication، فعّل Email وGoogle، وحط `NEXT_PUBLIC_SITE_URL/auth/callback` في Redirect URLs.
4. `npm install` ثم `npm run dev`.
5. سجّل بحسابك، وبعدين نفّذ في SQL Editor عشان تبقى أدمن:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'YOUR_EMAIL');
   ```
6. استورد وحدات المنهج من `/admin/import`، وبعدها انشرها من `/admin/words`.

أوامر مفيدة: `npm test`, `npm run typecheck`, `npm run build`.

## الأمان

- RLS على كل الجداول، والطالب يقرا بياناته بس.
- كل الكتابة بتعدي على السيرفر بعد التحقق من الجلسة، والتصحيح بيحصل على السيرفر.
- النقاط مرة واحدة لكل تمرين في اليوم وفي حد يومي.
- أرقام أولياء الأمور بيشوفها الأدمن بس وبموافقة الطالب.

## License notice

© 2026 Moaz (AlMo) — All Rights Reserved. شوف ملف LICENSE.
