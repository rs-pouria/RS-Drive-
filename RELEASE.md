<div dir="rtl" align="center">

<img src="https://raw.githubusercontent.com/rs-pouria/RS-Drive-/main/docs/screenshots/01-hero.png" width="100%" alt="RS Driver v2.3">

# RS Driver v2.3

**رفع تخصصی باگ سایه‌ها، گلیچ بازتاب جاده خیس و افت فریم روی GPUهای موبایل (Adreno / Mali / PowerVR)**

[![دانلود مستقیم APK](https://img.shields.io/badge/%D8%AF%D8%A7%D9%86%D9%84%D9%88%D8%AF_RS--Driver--v2.3.apk-ffb512?style=for-the-badge&logo=android&logoColor=111419)](https://github.com/rs-pouria/RS-Drive-/releases/download/v2.3.0/RS-Driver-Android-v2.3-release.apk)

</div>

<div dir="rtl">

## مشخصات فایل انتشار

| مشخصه | مقدار |
|---|---|
| **فایل** | `RS-Driver-Android-v2.3-release.apk` |
| **نسخه** | `2.3` (`versionCode: 11`) |
| **اندروید مورد نیاز** | `7.0` به بالا (`minSdk 24`، `targetSdk 36`) |
| **شناسه بسته** | `com.rsdrive.app` (نصب مستقیم روی نسخه‌های قبل) |
| **زبان** | فارسی و انگلیسی |

## رفع ریشه‌ای باگ سایه‌ها، گرافیک و افت FPS در نسخه ۲.۳

- **سایه‌های تک‌پاس و بدون درز روی موبایل:** حذف تقسیم ۲فریمی `scissorTest` روی `DepthTexture` و حذف تداخل دوبرابر `shadeDepth/shadeLast` روی اندروید؛ تثبیت اندازه اطلس سایه (`1536` در حالت `Auto` بدون بازتخصیص وسط رانندگی و با فیلتر سخت‌افزاری ۲-تپ)، افزودن `polygonOffset` به `shadowDepth` و `nature.depth` و تعیین صریح `highp sampler2DShadow` در `light.js` و `air.js` برای حذف خط‌وخط‌های acne و گلیچ دقت پایین روی درایورهای GLSL ES 3.0.
- **حذف گلیچ بازتاب آسفالت خیس (`mirrorTex`):** خاموش‌کردن `reflectionCrop` (`scissorTest` روی `mirrorTex` دارای `generateMipmaps: true`) در موبایل تا ردیف‌های قدیمی و پاک‌نشده داخل mipmapها پخش نشوند.
- **بازگرداندن `autoClear` استاندارد برای GPUهای TBDR:** حذف `r.autoClear = false` از `Optics.finish()` که روی Adreno و Mali باعث خواندن اضافه framebuffer از DRAM و آرتیفکت بعد از resize می‌شد، همراه با بی‌اعتبار کردن تاریخچه هنگام تغییر اندازه `localAir`.
- **حذف ۸۷.۵٪ مکث‌های mipmap مکعب بازتاب (`cubeCam`):** خاموش‌کردن `generateMipmaps` روی آپدیت‌های تکی چهره مکعب و تولید mipmap فقط هنگام تکمیل چرخه یا `force` (۸ برابر کاهش `gl.generateMipmap(TEXTURE_CUBE_MAP)`!).
- **پایداری نرخ فریم روی اندروید:** غیرفعال‌کردن `EXT_disjoint_timer_query_webgl2` ناپایدار در WebView، محدودکردن سقف upscale پس‌پردازش موبایل (`cap: 760000`، `maxRatio: 1.22`) تا گوشی‌های تحت فشار گرفتار بار post-processing نشوند و تنظیم صریح `View.LAYER_TYPE_NONE` روی WebView.

## نصب

1. فایل **`RS-Driver-Android-v2.3-release.apk`** را دانلود کنید.
2. در صورت درخواست سیستم، اجازه‌ی **نصب برنامه‌های ناشناس** را فعال کنید.
3. دکمه‌ی **نصب** را بزنید. *(به‌روزرسانی مستقیم روی نسخه‌ی قبلی)*

---

<sub>منتشرشده با مجوز MIT بر پایه‌ی <a href="https://github.com/Leonxlnx/Strada">Strada · Passo Sera</a></sub>

</div>
