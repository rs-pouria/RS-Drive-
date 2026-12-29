package com.example

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color as AndroidColor
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.ConsoleMessage
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.example.strada.StradaAssetInterceptor
import com.example.strada.StradaBridge
import com.example.ui.theme.StradaObsidian
import com.example.ui.theme.StradaTheme

class MainActivity : ComponentActivity() {
  private var webView: WebView? = null
  private var immersiveFullscreen: Boolean = true

  private val backCallback =
    object : OnBackPressedCallback(true) {
      override fun handleOnBackPressed() {
        val wv = webView
        if (wv == null) {
          isEnabled = false
          onBackPressedDispatcher.onBackPressed()
          return
        }
        wv.evaluateJavascript("Boolean(window.__stradaApp && window.__stradaApp.handleAndroidBack())") { result ->
          if (result != "true") {
            isEnabled = false
            onBackPressedDispatcher.onBackPressed()
          }
        }
      }
    }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
      window.attributes =
        window.attributes.apply {
          layoutInDisplayCutoutMode =
            WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }
    }
    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    applySystemBars(immersiveFullscreen)
    onBackPressedDispatcher.addCallback(this, backCallback)

    setContent {
      StradaTheme {
        StradaGameSurface(
          modifier = Modifier.fillMaxSize().background(StradaObsidian).testTag("strada_webview"),
          createWebView = { createStradaWebView() },
        )
      }
    }
  }

  @SuppressLint("SetJavaScriptEnabled")
  private fun createStradaWebView(): WebView {
    webView?.let { return it }

    val interceptor = StradaAssetInterceptor(assets)
    val bridge =
      StradaBridge(
        context = this,
        onToggleFullscreen = {
          runOnUiThread {
            immersiveFullscreen = !immersiveFullscreen
            applySystemBars(immersiveFullscreen)
          }
        },
        isImmersiveFullscreen = { immersiveFullscreen },
        onFrameRate = { fps -> runOnUiThread { applyPanelRate(fps) } },
      )

    return WebView(this).apply {
      layoutParams =
        ViewGroup.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.MATCH_PARENT,
        )
      setLayerType(View.LAYER_TYPE_NONE, null)
      setBackgroundColor(AndroidColor.parseColor("#101316"))
      overScrollMode = View.OVER_SCROLL_NEVER
      isHorizontalScrollBarEnabled = false
      isVerticalScrollBarEnabled = false
      isFocusable = true
      isFocusableInTouchMode = true

      settings.apply {
        javaScriptEnabled = true
        domStorageEnabled = true
        mediaPlaybackRequiresUserGesture = false
        useWideViewPort = true
        loadWithOverviewMode = true
        setSupportZoom(false)
        builtInZoomControls = false
        displayZoomControls = false
        allowFileAccess = false
        allowContentAccess = false
        mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        cacheMode = WebSettings.LOAD_DEFAULT
      }
      val prefs = getSharedPreferences("rs_driver_native", MODE_PRIVATE)
      val lastCode = prefs.getInt("cached_version_code", -1)
      if (lastCode != BuildConfig.VERSION_CODE) {
        clearCache(true)
        prefs.edit().putInt("cached_version_code", BuildConfig.VERSION_CODE).apply()
      }
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false)
      }

      addJavascriptInterface(bridge, "AndroidBridge")

      webViewClient =
        object : WebViewClient() {
          override fun shouldInterceptRequest(
            view: WebView?,
            request: WebResourceRequest?,
          ): WebResourceResponse? {
            if (request == null) return null
            return interceptor.shouldIntercept(request)
          }

          override fun shouldOverrideUrlLoading(
            view: WebView?,
            request: WebResourceRequest?,
          ): Boolean {
            val url = request?.url ?: return false
            if (url.scheme.equals("https", ignoreCase = true) &&
              url.host.equals(StradaAssetInterceptor.HOST, ignoreCase = true)
            ) {
              return false
            }
            return try {
              startActivity(Intent(Intent.ACTION_VIEW, url))
              true
            } catch (_: Exception) {
              true
            }
          }

          override fun onRenderProcessGone(
            view: WebView?,
            detail: RenderProcessGoneDetail?,
          ): Boolean {
            Log.e("StradaWeb", "Render process gone (didCrash=${detail?.didCrash()}); reloading")
            view?.let { gone ->
              (gone.parent as? ViewGroup)?.removeView(gone)
              gone.destroy()
              webView = null
              recreate()
            }
            return true
          }
        }

      webChromeClient =
        object : WebChromeClient() {
          override fun onConsoleMessage(consoleMessage: ConsoleMessage?): Boolean {
            if (consoleMessage != null) {
              val msg = "${consoleMessage.message()} (${consoleMessage.sourceId()}:${consoleMessage.lineNumber()})"
              when (consoleMessage.messageLevel()) {
                ConsoleMessage.MessageLevel.ERROR -> Log.e("StradaWeb", msg)
                ConsoleMessage.MessageLevel.WARNING -> Log.w("StradaWeb", msg)
                else -> {}
              }
            }
            return super.onConsoleMessage(consoleMessage)
          }
        }

      loadUrl(StradaAssetInterceptor.BASE_URL)
      webView = this
    }
  }

  private var appliedPanelFps: Int = -1

  // Match the panel to the game's frame cap so a 90/120 Hz screen does not
  // wake the WebView for frames the game will not present (less heat, steadier pacing).
  private fun applyPanelRate(fps: Int) {
    val targetFps = if (fps <= 0) 0 else 60
    if (appliedPanelFps == targetFps) return
    appliedPanelFps = targetFps
    window.attributes = window.attributes.apply { preferredRefreshRate = if (targetFps == 0) 0f else 60f }
  }

  private fun applySystemBars(immersive: Boolean) {
    val controller = WindowCompat.getInsetsController(window, window.decorView)
    controller.systemBarsBehavior =
      WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    if (immersive) {
      controller.hide(WindowInsetsCompat.Type.systemBars())
    } else {
      controller.show(WindowInsetsCompat.Type.systemBars())
    }
    controller.isAppearanceLightStatusBars = false
    controller.isAppearanceLightNavigationBars = false
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (hasFocus) {
      applySystemBars(immersiveFullscreen)
    }
  }

  override fun onPause() {
    webView?.evaluateJavascript("window.__stradaApp && window.__stradaApp.audio && window.__stradaApp.audio.sleep(true)", null)
    webView?.onPause()
    super.onPause()
  }

  override fun onResume() {
    super.onResume()
    webView?.onResume()
    webView?.evaluateJavascript("if(!document.hidden&&window.__stradaApp&&window.__stradaApp.audio)window.__stradaApp.audio.sleep(false)", null)
    applySystemBars(immersiveFullscreen)
  }

  override fun onDestroy() {
    webView?.let { wv ->
      (wv.parent as? ViewGroup)?.removeView(wv)
      wv.stopLoading()
      wv.removeJavascriptInterface("AndroidBridge")
      wv.destroy()
    }
    webView = null
    super.onDestroy()
  }
}

@Composable
fun StradaGameSurface(
  modifier: Modifier = Modifier,
  createWebView: () -> WebView,
) {
  Box(modifier = modifier) {
    AndroidView(
      factory = { createWebView() },
      modifier = Modifier.fillMaxSize(),
    )
  }
}
