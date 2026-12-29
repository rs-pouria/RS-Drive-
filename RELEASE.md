<div dir="rtl" align="center">

<img src="https://raw.githubusercontent.com/rs-pouria/RS-Drive-/main/docs/screenshots/01-hero-v1.5.png" width="100%" alt="RS Driver نسخه‌ی ۱.۵ اندروید">

# 🏁 RS Driver — نسخه‌ی ۱.۵ اندروید

**خیلی روان‌تر، سبک‌تر و خنک‌تر روی همه‌ی گوشی‌های اندرویدی — کاملاً آفلاین!**

[![دانلود مستقیم APK](https://img.shields.io/badge/%F0%9F%93%A5_%D8%AF%D8%A7%D9%86%D9%84%D9%88%D8%AF_RS--Driver--v1.5.apk-ffb512?style=for-the-badge&logo=android&logoColor=111419)](https://github.com/rs-pouria/RS-Drive-/releases/download/v1.5.0/RS-Driver-Android-v1.5-release.apk)

</div>

<div dir="rtl">

## ✨ در این نسخه چه چیزهایی بهتر شده؟

- **لگ خیلی کمتر و نرمی بیشتر:** پردازش درخت‌ها، صخره‌ها و جاده بازنویسی شد تا حتی روی گوشی‌های ضعیف‌تر، حرکت نرم‌تر باشد.
- **مصرف رم و حافظه‌ی گرافیکی بسیار کمتر:** گوشی‌های ۲ تا ۳ گیگ رم دیگر درگیر سنگینی تصویر نمی‌شوند؛ گوشی‌های قوی‌تر همچنان بالاترین کیفیت را دارند.
- **داغ نشدن گوشی‌های ۹۰ و ۱۲۰ هرتز:** بازی به‌طور خودکار صفحه را روی ۶۰ هرتز قفل می‌کند تا مصرف باتری و دما پایین بماند.
- **تصویر شفاف‌تر در گوشی‌های پرچم‌دار:** بافت‌های جاده و مناظر روی گوشی‌های قدرتمند با بالاترین وضوح نمایش داده می‌شوند.

## 📥 راهنمای نصب (۳ مرحله)

1. فایل **`RS-Driver-Android-v1.5-release.apk`** را از دکمه‌ی بالا (یا بخش Assets پایین صفحه) دانلود کنید.
2. فایل را باز کنید و در صورت درخواست، اجازه‌ی **نصب از منابع ناشناس** را بدهید.
3. **نصب** را بزنید. نسخه‌ی جدید مستقیم روی نسخه‌ی قبلی نصب می‌شود و **رکوردها و تنظیمات شما حفظ می‌شوند**.

## 📸 تصاویر داخل بازی

<p align="center">
  <img src="https://raw.githubusercontent.com/rs-pouria/RS-Drive-/main/docs/screenshots/02-adaptive-performance.png" width="49%" alt="موتور گرافیکی هوشمند">
  <img src="https://raw.githubusercontent.com/rs-pouria/RS-Drive-/main/docs/screenshots/03-verona-garage.png" width="49%" alt="۳ خودروی اسپرت ورونا">
</p>
<p align="center">
  <img src="https://raw.githubusercontent.com/rs-pouria/RS-Drive-/main/docs/screenshots/04-crash-physics.png" width="49%" alt="فیزیک تصادف">
  <img src="https://raw.githubusercontent.com/rs-pouria/RS-Drive-/main/docs/screenshots/05-atmosphere-offline.png" width="49%" alt="آب‌وهوا و روز و شب">
</p>

## 💡 پیشنهاد تنظیمات

- **گوشی ضعیف / اقتصادی:** `Auto` (خودش روی حالت سبک تنظیم می‌شود)
- **گوشی میان‌رده:** `Auto` + `60 FPS`
- **گوشی پرچم‌دار:** `High` یا `Ultra` + `60 FPS`

---

<details>
<summary><b>🔧 جزئیات فنی و نتایج بنچمارک (اختیاری)</b></summary>

<br>

| معیار | `Auto` (کامل) | `Lite` | `Minimal` |
|---|---|---|---|
| **زمان CPU تابع `nature.populate()` (۶ فریم)** | `132.8 ms` | **`23.2 ms`** | **`10.1 ms`** |
| **شاخص مثلث‌های کوهستان (`Crinale`)** | `43,056` | **`6,072`** | **`4,830`** |
| **تکسچرهای ۲D در VRAM (تخمینی)** | ~336 MB | ~140 MB | **~90 MB** |
| **mipmap بافرهای بازتاب (`mirror` / `cube`)** | فعال | **خاموش** | **خاموش** |

- **نام بسته:** `com.rsdrive.app` · **نسخه:** `1.5` (`versionCode: 6`) · **اندروید:** ۷.۰ به بالا (`minSdk 24`، `targetSdk 36`)
- **حالت آفلاین:** همه‌ی فایل‌ها داخل APK هستند؛ فقط حالت رانندگی خصوصی دونفره (آنلاین) غیرفعال است.
- **منبع اصلی:** [Strada · Passo Sera](https://github.com/Leonxlnx/Strada) (MIT)

</details>

</div>
