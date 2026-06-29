import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View,
  StyleSheet,
  Image,
  Dimensions,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
  Animated,
  PanResponder,
  type GestureResponderEvent,
  type PanResponderGestureState } from 'react-native';
import {
  useRoute,
  useNavigation,
  type RouteProp} from '@react-navigation/native';
import { WallpaperModule, type WallpaperTarget } from '@src/shared/lib/native';
import { moderateScale } from '@src/shared/lib/ui-scaling';
import Icon from 'react-native-vector-icons/Ionicons';

// ─── Types ────────────────────────────────────────────────────────────────────
import { MainStackParamList } from '@src/app/navigation/MainStackNavigator';

import { TitleText, BodyText } from '@src/shared/ui/typography';
type PreviewRouteProp = RouteProp<
  MainStackParamList,
  'WallpaperPreview'
>;

// ─── Constants ────────────────────────────────────────────────────────────────

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('screen');
const MIN_SCALE = 1;
const MAX_SCALE = 3;

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Measure the distance between two touches. */
function getDistance(
  touches: React.TouchList | GestureResponderEvent['nativeEvent']['touches'],
): number {
  if (touches.length < 2) return 0;
  const dx = touches[0].pageX - touches[1].pageX;
  const dy = touches[0].pageY - touches[1].pageY;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Clamp a value between min and max. */
function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// ─── Component ────────────────────────────────────────────────────────────────

const WallpaperPreviewScreen = () => {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const route = useRoute<PreviewRouteProp>();
  const navigation = useNavigation<any>();

  const { title, source } = route.params;

  const [isSetting, setIsSetting] = useState(false);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [imageLoaded, setImageLoaded] = useState(false);

  // ─── Animated values ─────────────────────────────────────────────────────
  const scale = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  // Tracking values for gesture math
  const scaleRef = useRef(1);
  const translateXRef = useRef(0);
  const translateYRef = useRef(0);
  const lastDistance = useRef(0);
  const isPinching = useRef(false);

  // ─── Compute image display size (cover fit) ──────────────────────────────
  const displaySize = useMemo(() => {
    if (imageSize.width === 0 || imageSize.height === 0) {
      return { width: SCREEN_WIDTH, height: SCREEN_HEIGHT };
    }
    const imageAspect = imageSize.width / imageSize.height;
    const screenAspect = SCREEN_WIDTH / SCREEN_HEIGHT;

    // "Cover" fit: image fills the screen entirely (may overflow on one axis)
    if (imageAspect > screenAspect) {
      // Image is wider → match height, overflow width
      const h = SCREEN_HEIGHT;
      const w = h * imageAspect;
      return { width: w, height: h };
    } else {
      // Image is taller → match width, overflow height
      const w = SCREEN_WIDTH;
      const h = w / imageAspect;
      return { width: w, height: h };
    }
  }, [imageSize]);

  // ─── Clamping helpers ────────────────────────────────────────────────────
  const getMaxTranslate = useCallback(
    (currentScale: number) => {
      const scaledW = displaySize.width * currentScale;
      const scaledH = displaySize.height * currentScale;
      const maxX = Math.max(0, (scaledW - SCREEN_WIDTH) / 2);
      const maxY = Math.max(0, (scaledH - SCREEN_HEIGHT) / 2);
      return { maxX, maxY };
    },
    [displaySize],
  );

  const clampTranslation = useCallback(
    (x: number, y: number, currentScale: number) => {
      const { maxX, maxY } = getMaxTranslate(currentScale);
      return {
        x: clamp(x, -maxX, maxX),
        y: clamp(y, -maxY, maxY)};
    },
    [getMaxTranslate],
  );

  // ─── Pan Responder ───────────────────────────────────────────────────────
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,

        onPanResponderGrant: evt => {
          const touches = evt.nativeEvent.touches;
          if (touches.length === 2) {
            isPinching.current = true;
            lastDistance.current = getDistance(touches);
          } else {
            isPinching.current = false;
          }
        },

        onPanResponderMove: (evt, gestureState: PanResponderGestureState) => {
          const touches = evt.nativeEvent.touches;

          if (touches.length === 2) {
            // ── Pinch to zoom ─────────────────────────────────────────────
            isPinching.current = true;
            const dist = getDistance(touches);
            if (lastDistance.current > 0) {
              const ratio = dist / lastDistance.current;
              const newScale = clamp(
                scaleRef.current * ratio,
                MIN_SCALE,
                MAX_SCALE,
              );
              scaleRef.current = newScale;
              scale.setValue(newScale);

              // Re-clamp translation after scale change
              const clamped = clampTranslation(
                translateXRef.current,
                translateYRef.current,
                newScale,
              );
              translateXRef.current = clamped.x;
              translateYRef.current = clamped.y;
              translateX.setValue(clamped.x);
              translateY.setValue(clamped.y);
            }
            lastDistance.current = dist;
          } else if (!isPinching.current) {
            // ── Pan — allowed at any scale if image overflows the screen ──
            const newX = translateXRef.current + gestureState.dx;
            const newY = translateYRef.current + gestureState.dy;
            const clamped = clampTranslation(newX, newY, scaleRef.current);
            translateX.setValue(clamped.x);
            translateY.setValue(clamped.y);
          }
        },

        onPanResponderRelease: (
          _evt,
          gestureState: PanResponderGestureState,
        ) => {
          if (isPinching.current) {
            isPinching.current = false;
            lastDistance.current = 0;

            // Snap scale back to 1 if very close, but preserve pan position
            if (scaleRef.current < 1.05) {
              scaleRef.current = 1;
              // Clamp translation to valid bounds at scale=1 instead of resetting to center
              const clamped = clampTranslation(
                translateXRef.current,
                translateYRef.current,
                1,
              );
              translateXRef.current = clamped.x;
              translateYRef.current = clamped.y;
              Animated.parallel([
                Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
                Animated.spring(translateX, {
                  toValue: clamped.x,
                  useNativeDriver: true}),
                Animated.spring(translateY, {
                  toValue: clamped.y,
                  useNativeDriver: true}),
              ]).start();
            }
          } else {
            // Persist panned translation
            const clamped = clampTranslation(
              translateXRef.current + gestureState.dx,
              translateYRef.current + gestureState.dy,
              scaleRef.current,
            );
            translateXRef.current = clamped.x;
            translateYRef.current = clamped.y;
          }
        }}),
    [scale, translateX, translateY, clampTranslation],
  );

  // ─── Reset ───────────────────────────────────────────────────────────────
  const handleReset = useCallback(() => {
    scaleRef.current = 1;
    translateXRef.current = 0;
    translateYRef.current = 0;
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
    ]).start();
  }, [scale, translateX, translateY]);

  // ─── Compute crop rect from current transform ───────────────────────────
  const computeCropRect = useCallback(() => {
    const s = scaleRef.current;
    const tx = translateXRef.current;
    const ty = translateYRef.current;

    // The visible viewport in image-display-space coordinates
    // Center of image display is at (displaySize.width/2, displaySize.height/2)
    // After scaling by s and translating by (tx, ty), the viewport shows:
    const viewportCenterX = displaySize.width / 2 - tx / s;
    const viewportCenterY = displaySize.height / 2 - ty / s;

    const visibleW = SCREEN_WIDTH / s;
    const visibleH = SCREEN_HEIGHT / s;

    // Convert from display-space to image-space (original pixel coordinates)
    const scaleToImage = imageSize.width / displaySize.width;

    const cropX = (viewportCenterX - visibleW / 2) * scaleToImage;
    const cropY = (viewportCenterY - visibleH / 2) * scaleToImage;
    const cropW = visibleW * scaleToImage;
    const cropH = visibleH * scaleToImage;

    return {
      x: Math.max(0, Math.round(cropX)),
      y: Math.max(0, Math.round(cropY)),
      width: Math.round(cropW),
      height: Math.round(cropH)};
  }, [displaySize, imageSize]);

  // ─── Set wallpaper ───────────────────────────────────────────────────────
  const handleSetWallpaper = useCallback(
    async (target: WallpaperTarget) => {
      try {
        setIsSetting(true);
        const uri = Image.resolveAssetSource(source).uri;
        const cropRect = computeCropRect();
        const success = await WallpaperModule.setWallpaper(
          uri,
          target,
          cropRect,
        );
        if (success) {
          Alert.alert('Success', `Wallpaper set on ${target} screen!`, [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
        }
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to set wallpaper');
      } finally {
        setIsSetting(false);
      }
    },
    [source, computeCropRect, navigation],
  );

  const showTargetOptions = useCallback(() => {
    Alert.alert(
      'Set Wallpaper',
      'Where would you like to set this wallpaper?',
      [
        { text: 'Home Screen', onPress: () => handleSetWallpaper('home') },
        { text: 'Lock Screen', onPress: () => handleSetWallpaper('lock') },
        { text: 'Both', onPress: () => handleSetWallpaper('both') },
        { text: 'Cancel', style: 'cancel' },
      ],
      { cancelable: true },
    );
  }, [handleSetWallpaper]);

  // ─── Image onLoad ────────────────────────────────────────────────────────
  const handleImageLoad = useCallback(() => {
    const resolved = Image.resolveAssetSource(source);
    setImageSize({ width: resolved.width, height: resolved.height });
    setImageLoaded(true);
  }, [source]);

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      {/* Image with gesture transforms */}
      <Animated.View
        style={[
          styles.imageContainer,
          {
            transform: [{ translateX }, { translateY }, { scale }]},
        ]}
        {...panResponder.panHandlers}
      >
        <Image
          source={source}
          style={{
            width: displaySize.width,
            height: displaySize.height}}
          resizeMode="cover"
          onLoad={handleImageLoad}
        />
      </Animated.View>

      {/* Top bar — Back + Reset */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.topButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={moderateScale(24)} color={theme.colors.onSurface} />
        </TouchableOpacity>

        <TitleText size="md" colorVariant="primary" style={styles.title} numberOfLines={1}>
          {title}
        </TitleText>

        <TouchableOpacity
          style={styles.topButton}
          onPress={handleReset}
          activeOpacity={0.7}
        >
          <Icon name="refresh" size={moderateScale(22)} color={theme.colors.onSurface} />
        </TouchableOpacity>
      </View>

      {/* Hint text */}
      {imageLoaded && (
        <View style={styles.hintContainer}>
          <BodyText size="md" colorVariant="onSurface" style={styles.hintText}>Pinch to zoom • Drag to adjust</BodyText>
        </View>
      )}

      {/* Bottom action bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.setButton, isSetting && styles.setButtonDisabled]}
          onPress={showTargetOptions}
          activeOpacity={0.8}
          disabled={isSetting}
        >
          {isSetting ? (
            <ActivityIndicator size="small" color={theme.colors.onSurface} />
          ) : (
            <>
              <Icon
                name="checkmark-circle"
                size={moderateScale(22)}
                color={theme.colors.onSurface}
                style={styles.setButtonIcon}
              />
              <BodyText size="md" colorVariant="onSurface" style={styles.setButtonText}>Set Wallpaper</BodyText>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const getStyles = (theme: AppTheme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.surface, // Charcoal
  },
  imageContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center'},
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: moderateScale(44), // safe area estimate
    paddingHorizontal: moderateScale(8),
    paddingBottom: moderateScale(12),
    backgroundColor: 'rgba(0, 0, 0, 0.35)'},
  topButton: {
    width: moderateScale(44),
    height: moderateScale(44),
    borderRadius: moderateScale(22),
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center'},
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: theme.colors.onSurface,
    marginHorizontal: moderateScale(8)},
  hintContainer: {
    position: 'absolute',
    top: moderateScale(110),
    alignSelf: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(8),
    borderRadius: moderateScale(20)},
  hintText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: moderateScale(13),
    fontWeight: '500'},
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: moderateScale(24),
    paddingBottom: moderateScale(36),
    paddingTop: moderateScale(16),
    backgroundColor: 'rgba(0, 0, 0, 0.4)'},
  setButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary, // Warm Ochre
    paddingVertical: moderateScale(14),
    borderRadius: moderateScale(14),
    elevation: 4,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8},
  setButtonDisabled: {
    opacity: 0.6},
  setButtonIcon: {
    marginRight: moderateScale(8)},
  setButtonText: {
    color: theme.colors.onSurface,
    fontSize: moderateScale(17),
    fontWeight: '700',
    letterSpacing: 0.3}});

export default WallpaperPreviewScreen;
