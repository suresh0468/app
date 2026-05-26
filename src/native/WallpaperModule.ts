import { NativeModules, Platform } from 'react-native';

const { WallpaperModule } = NativeModules;

/**
 * Target screen for the wallpaper.
 */
export type WallpaperTarget = 'home' | 'lock' | 'both';

/**
 * Crop rectangle in original image pixel coordinates.
 * Defines which portion of the source image to use as wallpaper.
 */
export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface IWallpaperModule {
  /**
   * Sets the wallpaper from a local file path.
   * 
   * @param imagePath Absolute local path or URI to the image file.
   * @param target Target screen: 'home', 'lock', or 'both'.
   * @param cropRect Optional crop rectangle in original image pixels.
   *                 If provided, only this region of the image is used.
   *                 The wallpaper is set as fixed (non-scrollable).
   * @returns A promise that resolves to true if successful.
   */
  setWallpaper(imagePath: string, target: WallpaperTarget, cropRect?: CropRect): Promise<boolean>;
}

/**
 * A native module to manage Android wallpapers.
 * 
 * Note: Lock screen support requires Android 7.0 (API 24) or higher.
 * On older versions, setting to 'lock' or 'both' will only affect the home screen 
 * or be ignored depending on the OS version.
 */
export default {
  setWallpaper: async (imagePath: string, target: WallpaperTarget, cropRect?: CropRect): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      console.warn('WallpaperModule is only supported on Android.');
      return false;
    }
    
    if (!WallpaperModule) {
      throw new Error('Native WallpaperModule not found. Ensure the native package is registered.');
    }

    // Pass cropRect as a plain object map (ReadableMap on Kotlin side)
    // If no cropRect, pass null so the native side uses full-screen crop
    return WallpaperModule.setWallpaper(imagePath, target, cropRect ?? null);
  }
} as IWallpaperModule;
