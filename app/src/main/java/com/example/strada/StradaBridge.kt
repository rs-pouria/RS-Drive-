package com.example.strada

import android.content.ContentValues
import android.content.Context
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.webkit.JavascriptInterface
import java.io.File
import java.io.FileOutputStream

class StradaBridge(
  private val context: Context,
  private val onToggleFullscreen: () -> Unit,
  private val isImmersiveFullscreen: () -> Boolean,
  private val onFrameRate: (Int) -> Unit = {},
) {
  @JavascriptInterface
  fun savePhoto(dataUrl: String, fileName: String): Boolean {
    return try {
      val base64 = dataUrl.substringAfter("base64,", "")
      if (base64.isEmpty()) return false
      val bytes = Base64.decode(base64, Base64.DEFAULT)
      val safeName = File(fileName).name.ifBlank { "RS-Driver-${System.currentTimeMillis()}.png" }

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        val values = ContentValues().apply {
          put(MediaStore.Images.Media.DISPLAY_NAME, safeName)
          put(MediaStore.Images.Media.MIME_TYPE, "image/png")
          put(MediaStore.Images.Media.RELATIVE_PATH, "${Environment.DIRECTORY_PICTURES}/RS Driver")
          put(MediaStore.Images.Media.IS_PENDING, 1)
        }
        val resolver = context.contentResolver
        val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
          ?: return false
        try {
          resolver.openOutputStream(uri)?.use { out ->
            out.write(bytes)
          } ?: run {
            resolver.delete(uri, null, null)
            return false
          }
          values.clear()
          values.put(MediaStore.Images.Media.IS_PENDING, 0)
          resolver.update(uri, values, null, null)
          true
        } catch (e: Exception) {
          try { resolver.delete(uri, null, null) } catch (_: Exception) {}
          throw e
        }
      } else {
        val dir = context.getExternalFilesDir(Environment.DIRECTORY_PICTURES) ?: return false
        if (!dir.exists()) dir.mkdirs()
        val file = File(dir, safeName)
        FileOutputStream(file).use { it.write(bytes) }
        true
      }
    } catch (_: Exception) {
      false
    }
  }

  @JavascriptInterface
  fun toggleFullscreen() {
    onToggleFullscreen()
  }

  @JavascriptInterface
  fun isFullscreen(): Boolean = isImmersiveFullscreen()

  /** 60 or 30 asks the display for 60 Hz; 0 lets the panel run at its native rate. */
  @JavascriptInterface
  fun setFrameRate(fps: Int) {
    onFrameRate(fps)
  }

  /** Total physical RAM in gigabytes so Auto chooses the right first-launch tier. */
  @JavascriptInterface
  fun getRamGb(): Double {
    return try {
      val am = context.getSystemService(Context.ACTIVITY_SERVICE) as? android.app.ActivityManager
        ?: return 0.0
      val info = android.app.ActivityManager.MemoryInfo()
      am.getMemoryInfo(info)
      info.totalMem / (1024.0 * 1024.0 * 1024.0)
    } catch (_: Exception) {
      0.0
    }
  }

  @JavascriptInterface
  fun isLowRam(): Boolean {
    return try {
      val am = context.getSystemService(Context.ACTIVITY_SERVICE) as? android.app.ActivityManager
        ?: return false
      am.isLowRamDevice
    } catch (_: Exception) {
      false
    }
  }
}
