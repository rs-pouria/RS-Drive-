<div dir="rtl" align="center">

<img src="https://raw.githubusercontent.com/rs-pouria/RS-Drive-/main/docs/screenshots/01-hero-v1.6.png" width="100%" alt="RS Driver — بازی رانندگی آفلاین اندروید">

# 🏁 RS Driver — بازی رانندگی جاده کوهستانی (آفلاین)

**۲۴ کیلومتر جاده کوهستانی، ۳ خودروی اسپرت، باران و روز و شب، مسابقه و حالت عکاسی — بدون نیاز به اینترنت!**

[![دانلود نسخه جدید](https://img.shields.io/badge/%F0%9F%93%A5_%D8%AF%D8%A7%D9%86%D9%84%D9%88%D8%AF_%D9%85%D8%B3%D8%AA%D9%82%DB%8C%D9%85_APK_(%D9%86%D8%B3%D8%AE%D9%87_1.6)-ffb512?style=for-the-badge&logo=android&logoColor=111419)](https://github.com/rs-pouria/RS-Drive-/releases/download/v1.6.0/RS-Driver-Android-v1.6-release.apk)
&nbsp;
[![صفحه انتشارها](https://img.shields.io/badge/%D8%B5%D9%81%D8%AD%D9%87_%D8%B1%DB%8C%D9%84%DB%8C%D8%B2%D9%87%D8%A7-1f2937?style=for-the-badge&logo=github&logoColor=white)](https://github.com/rs-pouria/RS-Drive-/releases/latest)

**حجم:** حدود ۸۵ مگابایت &nbsp;|&nbsp; **اندروید:** ۷.۰ به بالا &nbsp;|&nbsp; **زبان:** فارسی و انگلیسی &nbsp;|&nbsp; **اینترنت:** لازم نیست

</div>

---

<div dir="rtl">

## 📥 نصب در ۳ مرحله ساده

1. روی دکمه زرد **«دانلود مستقیم APK»** بالا بزنید تا فایل بازی دانلود شود.
2. فایل دانلودشده را باز کنید؛ اگر گوشی اجازه خواست، گزینه‌ی **نصب برنامه‌های ناشناس** را روشن کنید.
3. دکمه‌ی **نصب** را بزنید و بازی کنید! *(اگر نسخه قبلی را دارید، مستقیم روی آن نصب می‌شود و رکوردها و تنظیمات شما می‌ماند.)*

## 🎮 ویژگی‌های بازی

- **مسیر ۲۴ کیلومتری پیوسته:** از دریاچه و جنگل سبز تا روستا، پل‌های مرتفع، گردنه برفی و ساحل غروب.
- **۳ خودروی اسپرت ورونا:** `Corsa 6S`، `Falco R` (موتور V10) و `Strale 82` کلاسیک با قابلیت رنگ‌آمیزی.
- **روان روی همه‌ی گوشی‌ها:** گرافیک هوشمند خودکار که روی گوشی‌های اقتصادی تا پرچم‌دار بهترین تعادل بین زیبایی و نرمی را تنظیم می‌کند.
- **آب‌وهوا و نورپردازی زنده:** آفتاب، غروب، شب پرستاره، باران و انعکاس روی آسفالت خیس.
- **حالت‌های بازی:** رانندگی آزاد، مسابقه‌ی ۶ نفره با هوش مصنوعی، تایم‌تریال و حالت عکاسی (ذخیره در گالری `Pictures/RS Driver`).
- **کاملاً آفلاین:** بدون تبلیغات، بدون نیاز به اینترنت و بدون نیاز به دیتای اضافه.

## 📸 تصاویر داخل بازی

<p align="center">
  <img src="https://raw.githubusercontent.com/rs-pouria/RS-Drive-/main/docs/screenshots/02-adaptive-performance.png" width="49%" alt="موتور گرافیکی هوشمند">
  <img src="https://raw.githubusercontent.com/rs-pouria/RS-Drive-/main/docs/screenshots/03-verona-garage.png" width="49%" alt="۳ خودروی اسپرت ورونا">
</p>
<p align="center">
  <img src="https://raw.githubusercontent.com/rs-pouria/RS-Drive-/main/docs/screenshots/04-crash-physics.png" width="49%" alt="فیزیک تصادف">
  <img src="https://raw.githubusercontent.com/rs-pouria/RS-Drive-/main/docs/screenshots/05-atmosphere-offline.png" width="49%" alt="آب‌وهوا و روز و شب">
</p>

## ⚙️ کدام تنظیم برای گوشی من بهتر است؟

| گوشی شما | پیشنهاد ما |
|---|---|
| **اقتصادی / ضعیف** | گرافیک `Auto` (خودش روی حالت سبک و روان تنظیم می‌شود) |
| **میان‌رده** | گرافیک `Auto` + `60 FPS` |
| **پرچم‌دار / قوی** | گرافیک `High` یا `Ultra` + `60 FPS` |

---

<details>
<summary><b>🔧 اطلاعات فنی و بخش توسعه‌دهندگان (برای کاربران عادی لازم نیست)</b></summary>

<br>

- **نام بسته:** `com.rsdrive.app` · **نسخه:** `1.6` (`versionCode: 7`) · `minSdk 24` / `targetSdk 36`
- **ساختار مخزن:**
  - `app/` — پوسته‌ی اندروید (Kotlin + WebView آفلاین با `StradaAssetInterceptor` و R8 فعال)
  - `strada-android/` — سورس وب و WebGL2 (Three.js + Vite)
  - `strada-original/` — نسخه‌ی مرجع
  - `.github/workflows/` — بیلد و انتشار خودکار APK امضاشده
- **بهینه‌سازی‌های کلیدی تا نسخه‌ی ۱.۶:** R8 + `isShrinkResources`، تبدیل بی‌اتلاف ۸ بافت PNG به WebP (۴.۹ MB صرفه‌جویی)، مدیریت فشار حافظه (`onTrimMemory` / `trimMemory`)، ایمن‌سازی `setPointerCapture` لمسی، حذف `dFdx`/`textureSize` روی جاده‌های بدون mipmap، بازنویسی `nature.populate()` (تا ۱۳.۱× سریع‌تر)، مدیریت ۳سطحی VRAM، برش کوهستان پشت مه (`Crinale`) و قفل واقعی مود `60 Hz`.
- **محدودیت:** حالت رانندگی خصوصی دونفره آنلاین است و در این نسخه‌ی آفلاین غیرفعال شده است.
- **منبع اصلی:** بر پایه‌ی پروژه‌ی متن‌باز [Strada · Passo Sera](https://github.com/Leonxlnx/Strada) از Leon Lin با مجوز MIT.

</details>

</div>
