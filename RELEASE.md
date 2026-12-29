<div dir="rtl" align="center">

<img src="https://raw.githubusercontent.com/rs-pouria/RS-Drive-/main/docs/screenshots/01-hero-v1.6.png" width="100%" alt="RS Driver نسخه‌ی ۱.۶ اندروید">

# 🏁 RS Driver — نسخه‌ی ۱.۶ اندروید

**سبک‌تر، سریع‌تر و پایدارتر روی همه‌ی گوشی‌های اندرویدی — کاملاً آفلاین!**

[![دانلود مستقیم APK](https://img.shields.io/badge/%F0%9F%93%A5_%D8%AF%D8%A7%D9%86%D9%84%D9%88%D8%AF_RS--Driver--v1.6.apk-ffb512?style=for-the-badge&logo=android&logoColor=111419)](https://github.com/rs-pouria/RS-Drive-/releases/download/v1.6.0/RS-Driver-Android-v1.6-release.apk)

</div>

<div dir="rtl">

## ✨ تازه‌های این نسخه

- **حجم کمتر و اجرای سریع‌تر:** کدهای اضافه‌ی اندروید با R8 پاک‌سازی شدند و بافت‌های بازی بدون هیچ افت کیفیتی فشرده‌تر شدند تا بازی سریع‌تر دانلود و باز شود.
- **کنترل لمسی مطمئن‌تر:** لمس پدال‌ها و فرمان در شرایط چندلمسی یا تغییر صفحه دیگر گیر نمی‌کند.
- **پایداری بیشتر روی گوشی‌های کم‌رم:** هنگام کم‌آمدن حافظه‌ی گوشی، بازی به‌صورت هوشمند حافظه‌ی اضافه را آزاد می‌کند تا کرش نکند.
- **صدای هوشمندانه‌تر:** با آمدن تماس یا رفتن به پس‌زمینه، صدا بلافاصله قطع می‌شود و با برگشتن به بازی درست برمی‌گردد.
- **لگ کمتر در جاده‌های خیس:** پردازش بازتاب روی گوشی‌های سبک‌تر ساده‌تر شده است.

## 📥 راهنمای نصب (۳ مرحله)

1. فایل **`RS-Driver-Android-v1.6-release.apk`** را از دکمه‌ی بالا (یا بخش Assets پایین صفحه) دانلود کنید.
2. فایل را باز کنید و در صورت درخواست، اجازه‌ی **نصب از منابع ناشناس** را بدهید.
3. **نصب** را بزنید. نسخه‌ی جدید مستقیم روی نسخه‌های قبلی نصب می‌شود و **رکوردها و تنظیمات شما حفظ می‌شوند**.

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
<summary><b>🔧 جزئیات فنی (اختیاری)</b></summary>

<br>

- **بهینه‌سازی‌های نسخه‌ی ۱.۶:** فعال‌سازی `isMinifyEnabled` و `isShrinkResources` (R8) با قواعد محافظتی `StradaBridge`، تبدیل بی‌اتلاف ۸ بافت PNG به WebP (صرفه‌جویی `4.90 MB` با تطابق ۱۰۰٪ پیکسلی — `weather.png` از `2.62 MB` به `0.21 MB`)، مدیریت `onTrimMemory` / `onLowMemory` ← `trimMemory()`، ایمن‌سازی `setPointerCapture` / `releasePointerCapture`، مسیر سریع `mirrorMips` در شیدر جاده و ارتقای `setup-java` به `v5`.
- **نتایج کلیدی از ۱.۵ به ۱.۶:** `nature.populate()` تا **۱۳.۱×** سریع‌تر (`132.8 ms` ← `10.1 ms` در Minimal)، `Crinale` تا **۸.۹×** سبک‌تر، VRAM تکسچرهای ۲D روی Minimal حدود **`~90 MB`**.
- **نام بسته:** `com.rsdrive.app` · **نسخه:** `1.6` (`versionCode: 7`) · **اندروید:** ۷.۰ به بالا (`minSdk 24`، `targetSdk 36`)
- **منبع اصلی:** [Strada · Passo Sera](https://github.com/Leonxlnx/Strada) (MIT)

</details>

</div>
