# Keep JS bridge methods exposed to WebView
-keepclassmembers class com.example.strada.StradaBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-keep class com.example.strada.StradaBridge { *; }
-keepattributes JavascriptInterface
-keepattributes *Annotation*

# Keep WebView asset interceptor and entry activity
-keep class com.example.MainActivity { *; }
-keep class com.example.strada.StradaAssetInterceptor { *; }

# Keep source file and line numbers minimal for readable crash reports
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
