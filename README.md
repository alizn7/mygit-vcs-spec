# نسخه‌ی وب سند پروژه گیت

```
site/
  spec.html             ← سند اصلی A4 (فقط همین را ویرایش کنید)
  lg.png                ← لوگوی دانشگاه (spec.html از آن استفاده می‌کند)
  project-git-spec.pdf  ← فایل دانلودی PDF
  template.html         ← قالب صفحه‌ی وب
  build.py              ← spec.html را داخل قالب می‌ریزد و index.html می‌سازد
  index.html            ← خروجی ساخته‌شده
  assets/               ← site.css، site.js، player.js و لوگوی گیت
  tools/mygit-voice/    ← سورس ابزار کامیت صوتی امتیازی (راهنما: README.md داخل همین پوشه)
  tools/mygit-voice.zip ← بسته‌ی دانلودی ابزار (build.py خودکار می‌سازد)
.github/workflows/pages.yml
```

## به‌روزرسانی محتوا
1. فقط `site/spec.html` را ویرایش کنید.
2. اجرا: `python3 site/build.py` (فقط کتابخانه‌ی استاندارد پایتون؛ وابستگی ندارد). این دستور `index.html` و `tools/mygit-voice.zip` را می‌سازد.
3. برای دیدن محلی: `cd site && python3 -m http.server` و باز کردن `http://localhost:8000`.
4. بعد از خروجی گرفتن PDF جدید از `spec.html`، فایل `site/project-git-spec.pdf` را جایگزین کنید.

## انتشار روی GitHub Pages
1. پوشه‌ی `site/` و `.github/` را در ریشه‌ی ریپازیتوری قرار دهید و push کنید.
2. در تنظیمات ریپازیتوری: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. هر push روی `main` که `site/` را تغییر دهد، سایت را دوباره می‌سازد و منتشر می‌کند.

## نکته‌ها
- بسته‌ی `tools/mygit-voice.zip` از پاورقی سایت و بخش ۸-۲ سند (نشانی کامل، در PDF هم قابل کلیک) دانلود می‌شود. اگر نام ریپو یا نشانی سایت عوض شد، این نشانی را در `spec.html` هم عوض کنید. قبل از اعلام به دانشجوها، آن را یک بار با کلید واقعی Gemini تست کنید.
- سناریوی تعاملی پیوست (`assets/player.js`) داده‌های خودش را دارد؛ اگر سناریوی پیوست در سند عوض شد، این فایل هم باید هماهنگ شود.
- فونت‌ها (Vazirmatn و JetBrains Mono) از Google Fonts بارگذاری می‌شوند. اگر برای کاربران در دسترس نبود، فایل‌های woff2 را در `assets/fonts/` بگذارید و `@font-face` محلی جایگزین لینک کنید.
