<div align="center">

<img src="app/icons/192.png" width="96" alt="شعار بلانر 2027">

# بلانر 2027

**«في عمر السعي، بس للحياة نصيب»**

بلانر شخصي عربي لسنة 2027: يومك، عاداتك، أهدافك، صحتك وفلوسك في مكان واحد.

[**🌸 جرّبي التطبيق**](https://smrh-planner-2027.netlify.app) · [سياسة الخصوصية](https://smrh-planner-2027.netlify.app/privacy.html)

![PWA](https://img.shields.io/badge/PWA-installable-8B5CF6)
![RTL](https://img.shields.io/badge/العربية-RTL-E83E91)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3ECF8E)
![JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-F7DF1E)

</div>

## لقطات من التطبيق

<sub>كل البيانات الظاهرة وهمية لغرض العرض.</sub>

<table>
<tr>
<td align="center"><img src="docs/today.png" width="250" alt="يومي"><br><sub>يومي</sub></td>
<td align="center"><img src="docs/goals.png" width="250" alt="لوحة الأحلام"><br><sub>لوحة الأحلام</sub></td>
<td align="center"><img src="docs/money.png" width="250" alt="فلوسي"><br><sub>فلوسي</sub></td>
</tr><tr>
<td align="center"><img src="docs/garden.png" width="250" alt="حديقة السنة"><br><sub>حديقة السنة</sub></td>
<td align="center"><img src="docs/health.png" width="250" alt="صحتي"><br><sub>صحتي</sub></td>
<td align="center"><img src="docs/more.png" width="250" alt="الأقسام"><br><sub>الأقسام</sub></td>
</tr>
</table>

## المزايا

- 🗓️ **لوحة اليوم:** أولويات، عادات، ماء، خطوات، نوم ومزاج، حسب نوع اليوم.
- 🎯 **الأهداف:** مراحل وطرق قياس مختلفة للتقدم.
- 🌱 **حديقة تنمو** مع إنجازاتك ولا تذبل. العبادات خارج النقاط والمنافسة.
- 💰 **الفلوس:** دخل ومصروف وميزانيات وحصالات ادخار.
- 📖 **يوميات** ومراجعات أسبوعية وشهرية وربع سنوية وحصاد السنة.
- 🎨 **ستة ثيمات**، منها الوضع الليلي.
- 📱 **يُثبَّت كتطبيق** ويعمل بدون إنترنت بعد أول فتح.
- ☁️ **حساب ومزامنة** بين الأجهزة، أو استخدام بدون حساب.

## التقنيات

| الطبقة | المستخدم |
|---|---|
| الواجهة | HTML و CSS و JavaScript بدون إطار عمل، ورسوم SVG |
| الحسابات والبيانات | Supabase (Auth + Postgres) |
| العمل دون اتصال | Service Worker وتخزين محلي |
| الاستضافة | Netlify |

## الخصوصية والأمان

- كل مستخدم يقرأ ويعدّل صفوفه فقط عبر **Row Level Security**.
- المفتاح الموجود في `app/config.js` هو المفتاح **العام** المصمم للمتصفح. لا توجد مفاتيح سرية في المستودع.
- البيانات غير مشفرة من طرف إلى طرف، ومشغّل الخدمة يملك صلاحية إدارية على قاعدة البيانات.
- يمكن للمستخدم تصدير بياناته أو حذف حسابه.

## التشغيل محلياً

```bash
python3 -m http.server -d app 8000
```

للربط بمشروع Supabase خاص بك: شغّل `supabase.sql` في SQL Editor، ثم ضع رابط المشروع والمفتاح العام في `app/config.js`.

## بنية المشروع

```
app/           الموقع المنشور (ناتج البناء وملفات ثابتة)
src/           الكود المصدري
docs/          لقطات الشاشة
tests/         اختبار Playwright يحاكي Supabase
build.py       يجمع src داخل app
supabase.sql   الجدول وسياسات الحماية
```

بعد تعديل `src/` شغّل `python3 build.py` ثم `python3 tests/test.py`.

## التواصل

📮 smrh.code@gmail.com

---

<sub>© 2026 Samira Hassan. جميع الحقوق محفوظة.</sub>
