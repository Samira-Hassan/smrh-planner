# smrh-planner (بلانر 2027)

تطبيق ويب (PWA) بحسابات Supabase. الموقع المنشور هو مجلد `app/`.

- التعديل في `src/` ثم `python3 build.py` (يعيد توليد `app/`). لا تعدّلي `app/app.js` يدوياً.
- قاعدة البيانات: `supabase.sql` (شُغّل مرة واحدة على المشروع).
- الاختبار: `python3 tests/test.py` (يحتاج Playwright، ويحاكي Supabase).
- `app/config.js` يحوي المفتاح العام فقط. لا تضعي مفتاح secret أو service_role.
- كل نشر على Netlify يستهلك من رصيد الخطة، فاجمعي التعديلات.

## قبل التوزيع
- [ ] بريد التواصل في `app/privacy.html`
- [ ] خدمة بريد (SMTP) في Supabase ثم تفعيل تأكيد البريد
