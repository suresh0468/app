package com.app.wallpaper

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import android.graphics.Rect
import java.io.IOException

class WallpaperModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    private val wallpaperService: WallpaperManagerService by lazy {
        WallpaperManagerService(reactContext)
    }

    override fun getName(): String {
        return "WallpaperModule"
    }

    @ReactMethod
    fun setWallpaper(imagePath: String, targetStr: String, cropRectMap: ReadableMap?, promise: Promise) {
        val target = WallpaperTarget.fromString(targetStr)
        if (target == null) {
            promise.reject("INVALID_TARGET", "Target must be 'home', 'lock', or 'both'")
            return
        }

        // Parse the optional crop rect from JS
        val cropRect: Rect? = if (cropRectMap != null) {
            try {
                val x = cropRectMap.getInt("x")
                val y = cropRectMap.getInt("y")
                val w = cropRectMap.getInt("width")
                val h = cropRectMap.getInt("height")
                Rect(x, y, x + w, y + h)
            } catch (e: Exception) {
                null // Fall back to full-screen crop if parsing fails
            }
        } else {
            null
        }

        // Run on a background thread to avoid blocking the main UI thread during bitmap processing
        Thread {
            try {
                wallpaperService.setWallpaper(imagePath, target, cropRect)
                promise.resolve(true)
            } catch (e: IOException) {
                promise.reject("IO_ERROR", "Failed to set wallpaper: ${e.message}", e)
            } catch (e: SecurityException) {
                promise.reject("PERMISSION_DENIED", "App lacks SET_WALLPAPER permission", e)
            } catch (e: Exception) {
                promise.reject("UNKNOWN_ERROR", "An unexpected error occurred: ${e.message}", e)
            }
        }.start()
    }
}
