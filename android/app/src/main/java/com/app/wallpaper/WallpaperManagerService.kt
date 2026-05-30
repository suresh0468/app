package com.app.wallpaper

import android.app.WallpaperManager
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Rect
import android.net.Uri
import android.os.Build
import java.io.File
import java.io.IOException
import java.io.InputStream
import java.net.URL

enum class WallpaperTarget(val value: String) {
    HOME("home"),
    LOCK("lock"),
    BOTH("both");

    companion object {
        fun fromString(value: String): WallpaperTarget? {
            return values().find { it.value == value }
        }
    }
}

class WallpaperManagerService(private val context: Context) {

    private val wallpaperManager: WallpaperManager by lazy {
        WallpaperManager.getInstance(context)
    }

    /**
     * Sets the wallpaper from a URI (file path, content URI, or remote URL).
     *
     * @param uriString The URI of the image.
     * @param target The target screen (home, lock, or both).
     * @param cropRect Optional crop rectangle in image pixel coordinates (left, top, right, bottom).
     *                 If null, a full-screen-sized crop is applied to prevent scrolling.
     */
    @Throws(IOException::class, SecurityException::class)
    fun setWallpaper(uriString: String, target: WallpaperTarget, cropRect: Rect? = null) {
        val inputStream = openInputStream(uriString)
            ?: throw IOException("Failed to open input stream for URI: $uriString")

        inputStream.use { stream ->
            val bitmap = decodeSampledBitmapFromStream(uriString, stream)
                ?: throw IOException("Failed to decode bitmap from URI: $uriString")

            try {
                // If a crop rect was provided, crop the bitmap first
                val finalBitmap = if (cropRect != null) {
                    cropBitmap(bitmap, cropRect)
                } else {
                    bitmap
                }

                // Compute a visibleCropHint that matches the screen dimensions
                // to prevent the wallpaper from scrolling across home screen pages
                val displayMetrics = context.resources.displayMetrics
                val screenRect = Rect(0, 0, displayMetrics.widthPixels, displayMetrics.heightPixels)

                try {
                    when (target) {
                        WallpaperTarget.HOME -> {
                            wallpaperManager.setBitmap(finalBitmap, screenRect, true, WallpaperManager.FLAG_SYSTEM)
                        }
                        WallpaperTarget.LOCK -> {
                            setLockScreenWallpaper(finalBitmap, screenRect)
                        }
                        WallpaperTarget.BOTH -> {
                            wallpaperManager.setBitmap(finalBitmap, screenRect, true, WallpaperManager.FLAG_SYSTEM)
                            setLockScreenWallpaper(finalBitmap, screenRect)
                        }
                    }
                } finally {
                    if (finalBitmap !== bitmap) {
                        finalBitmap.recycle()
                    }
                }
            } finally {
                bitmap.recycle()
            }
        }
    }

    /**
     * Crops a bitmap to the specified rect, clamping to valid bounds.
     */
    private fun cropBitmap(source: Bitmap, rect: Rect): Bitmap {
        val x = rect.left.coerceIn(0, source.width - 1)
        val y = rect.top.coerceIn(0, source.height - 1)
        val w = rect.width().coerceIn(1, source.width - x)
        val h = rect.height().coerceIn(1, source.height - y)
        return Bitmap.createBitmap(source, x, y, w, h)
    }

    private fun setLockScreenWallpaper(bitmap: Bitmap, visibleCropHint: Rect?) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
            wallpaperManager.setBitmap(bitmap, visibleCropHint, true, WallpaperManager.FLAG_LOCK)
        }
    }

    private fun openInputStream(uriString: String): InputStream? {
        return try {
            if (uriString.startsWith("http")) {
                URL(uriString).openStream()
            } else {
                val uri = Uri.parse(uriString)
                if (uri.scheme == null) {
                    // First try as an actual file path
                    val file = File(uriString)
                    if (file.exists()) {
                        file.inputStream()
                    } else {
                        // In release builds, React Native bundles require()'d images
                        // as Android drawable resources. The resolved URI is just the
                        // resource name (e.g. "src_assets_wallpapers_ganesha").
                        val resId = context.resources.getIdentifier(
                            uriString, "drawable", context.packageName
                        )
                        if (resId != 0) {
                            context.resources.openRawResource(resId)
                        } else {
                            null
                        }
                    }
                } else {
                    context.contentResolver.openInputStream(uri)
                }
            }
        } catch (e: Exception) {
            null
        }
    }

    private fun decodeSampledBitmapFromStream(uriString: String, stream: InputStream): Bitmap? {
        // We need to read the stream twice (once for bounds, once for content)
        // If it's a URL, we might need to buffer or download it first.
        // For simplicity, let's just decode it directly if it's small, 
        // or buffer it if we can. 
        // Actually, setBitmap is quite memory intensive.
        
        // To avoid multiple network calls, let's download to a temp file if it's a URL
        var finalStream = stream
        var tempFile: File? = null
        
        if (uriString.startsWith("http")) {
            tempFile = File.createTempFile("wallpaper_", ".tmp", context.cacheDir)
            tempFile.outputStream().use { output ->
                stream.copyTo(output)
            }
            finalStream = tempFile.inputStream()
        }

        return try {
            if (tempFile != null) {
                decodeSampledBitmapFromFile(tempFile)
            } else {
                // If it's a local uri, we can open it again for the second pass
                val options = BitmapFactory.Options().apply {
                    inJustDecodeBounds = true
                }
                
                // First pass
                openInputStream(uriString)?.use { s ->
                    BitmapFactory.decodeStream(s, null, options)
                }

                options.inSampleSize = calculateInSampleSize(options, 2048, 2048)
                options.inJustDecodeBounds = false
                
                // Second pass
                openInputStream(uriString)?.use { s ->
                    BitmapFactory.decodeStream(s, null, options)
                }
            }
        } finally {
            tempFile?.delete()
        }
    }

    private fun decodeSampledBitmapFromFile(file: File): Bitmap? {
        val options = BitmapFactory.Options().apply {
            inJustDecodeBounds = true
        }
        BitmapFactory.decodeFile(file.absolutePath, options)
        options.inSampleSize = calculateInSampleSize(options, 2048, 2048)
        options.inJustDecodeBounds = false
        return BitmapFactory.decodeFile(file.absolutePath, options)
    }

    private fun calculateInSampleSize(options: BitmapFactory.Options, reqWidth: Int, reqHeight: Int): Int {
        val (height: Int, width: Int) = options.outHeight to options.outWidth
        var inSampleSize = 1
        if (height > reqHeight || width > reqWidth) {
            val halfHeight = height / 2
            val halfWidth = width / 2
            while (halfHeight / inSampleSize >= reqHeight && halfWidth / inSampleSize >= reqWidth) {
                inSampleSize *= 2
            }
        }
        return inSampleSize
    }
}
