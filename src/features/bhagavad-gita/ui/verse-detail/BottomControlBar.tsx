import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  LayoutChangeEvent,
  GestureResponderEvent,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import {
  scale,
  verticalScale,
  moderateScale,
} from '@src/shared/lib/ui-scaling';
import { TtsStatus, TtsEngineState } from '../../model/useTts';

import { BodyText, LabelText } from '@src/shared/ui/typography';
import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';
import LinearGradient from 'react-native-linear-gradient';
// ── Types ──
interface BottomControlBarProps {
  status: TtsStatus;
  engineState: TtsEngineState;
  rate: number;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onSpeedPress: () => void;
  progress?: number;
  onSeek?: (percentage: number) => void;
}

/**
 * Simplified bottom control bar with:
 *  - Play/Pause button (large, centered)
 *  - Speed control button
 */
const BottomControlBar = ({
  status,
  engineState,
  rate,
  onPlay,
  onPause,
  onResume,
  onSpeedPress,
  progress = 0,
  onSeek,
}: BottomControlBarProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  const isInitializing = engineState === 'initializing';
  const isEngineError = engineState === 'error';
  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';

  const [barWidth, setBarWidth] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragProgress, setDragProgress] = useState(0);

  const handleLayout = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  const horizontalMargin = scale(24);

  const getPercentage = (globalX: number) => {
    if (barWidth === 0) return 0;
    const localX = globalX - horizontalMargin;
    return (localX / barWidth) * 100;
  };

  const handleDragStart = (e: GestureResponderEvent) => {
    setIsDragging(true);
    const percentage = getPercentage(e.nativeEvent.pageX);
    setDragProgress(Math.max(0, Math.min(100, percentage)));
  };

  const handleDragMove = (e: GestureResponderEvent) => {
    const percentage = getPercentage(e.nativeEvent.pageX);
    setDragProgress(Math.max(0, Math.min(100, percentage)));
  };

  const handleDragEnd = (e: GestureResponderEvent) => {
    setIsDragging(false);
    if (barWidth > 0 && onSeek) {
      const percentage = getPercentage(e.nativeEvent.pageX);
      const bounded = Math.max(0, Math.min(100, percentage));
      onSeek(bounded);
    }
  };

  const activeProgress = isDragging ? dragProgress : progress;

  const progressStyle = useAnimatedStyle(() => {
    return {
      width: withTiming(`${activeProgress}%`, {
        duration: isDragging ? 50 : 150,
      }),
    };
  }, [activeProgress, isDragging]);
  const handlePlayPress = () => {
    if (isInitializing) return;
    if (isPlaying) {
      onPause();
    } else if (isPaused) {
      onResume();
    } else {
      onPlay();
    }
  };

  return (
    <View style={styles.container}>
      {/* Progress Bar */}
      <View
        style={styles.progressBarContainer}
        onLayout={handleLayout}
        onStartShouldSetResponder={() => true}
        onResponderGrant={handleDragStart}
        onResponderMove={handleDragMove}
        onResponderRelease={handleDragEnd}
        onResponderTerminate={handleDragEnd}
      >
        <View style={styles.progressBarTrack} pointerEvents="none">
          <Animated.View style={[styles.progressBarFill, progressStyle]}>
            <View style={styles.progressThumb} />
          </Animated.View>
        </View>
      </View>

      <View style={styles.controlsRow}>
        {/* Speed button */}
        <TouchableOpacity
          onPress={onSpeedPress}
          style={styles.speedButton}
          activeOpacity={0.7}
        >
          <BodyText size="md" colorVariant="onSurface" style={styles.speedText}>
            {rate.toFixed(1)}x
          </BodyText>
          <LabelText
            size="md"
            colorVariant="secondary"
            style={styles.speedLabel}
          >
            Speed
          </LabelText>
        </TouchableOpacity>

        {/* Play / Pause button (large) */}
        <TouchableOpacity
          onPress={handlePlayPress}
          style={[
            styles.playButton,
            isEngineError && styles.playButtonDisabled,
          ]}
          activeOpacity={isInitializing ? 1 : 0.7}
        >
          <LinearGradient
            colors={[theme.colors.secondary, theme.colors.primary]}
            style={[StyleSheet.absoluteFill, { borderRadius: moderateScale(28) }]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          {isInitializing ? (
            <ActivityIndicator size="small" color={theme.colors.onPrimary} />
          ) : isPlaying ? (
            // ⏸ Pause icon
            <View style={styles.pauseIconContainer}>
              <View style={styles.pauseBar} />
              <View style={styles.pauseBar} />
            </View>
          ) : (
            // ▶ Play icon
            <View style={styles.playIcon} />
          )}
        </TouchableOpacity>

        {/* Spacer to balance layout */}
        <View style={styles.spacer} />
      </View>
    </View>
  );
};

// ── Styles ──
const getStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.colors.surface,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.surface,
    },
    progressBarContainer: {
      height: verticalScale(20),
      marginHorizontal: scale(24),
      justifyContent: 'center',
      backgroundColor: 'transparent',
      marginTop: verticalScale(-10), // pull up slightly to overlap border visually
    },
    progressBarTrack: {
      height: verticalScale(3),
      width: '100%',
      backgroundColor: theme.colors.secondary + '40',
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: theme.colors.primary,
      borderTopRightRadius: moderateScale(2),
      borderBottomRightRadius: moderateScale(2),
      overflow: 'visible', // Ensure thumb doesn't get clipped
    },
    progressThumb: {
      position: 'absolute',
      right: moderateScale(-7),
      top: '50%',
      marginTop: moderateScale(-7),
      width: moderateScale(14),
      height: moderateScale(14),
      borderRadius: moderateScale(7),
      backgroundColor: theme.colors.primary,
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.4,
      shadowRadius: 6,
      elevation: 4,
    },
    controlsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: verticalScale(12),
      paddingHorizontal: scale(24),
    },
    playButton: {
      width: moderateScale(56),
      height: moderateScale(56),
      borderRadius: moderateScale(28),
      backgroundColor: theme.colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 6,
    },
    playButtonDisabled: {
      opacity: 0.4,
    },
    playIcon: {
      width: 0,
      height: 0,
      backgroundColor: 'transparent',
      borderStyle: 'solid',
      borderLeftWidth: moderateScale(16),
      borderRightWidth: 0,
      borderBottomWidth: moderateScale(10),
      borderTopWidth: moderateScale(10),
      borderLeftColor: theme.colors.onPrimary,
      borderRightColor: 'transparent',
      borderBottomColor: 'transparent',
      borderTopColor: 'transparent',
      marginLeft: moderateScale(4), // visual center adjustment
    },
    pauseIconContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      width: moderateScale(16),
      height: moderateScale(18),
    },
    pauseBar: {
      width: moderateScale(5),
      height: '100%',
      backgroundColor: theme.colors.onPrimary,
      borderRadius: 1.5,
    },
    speedButton: {
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: scale(24),
      minWidth: moderateScale(48),
    },
    speedText: {
      fontSize: moderateScale(15),
      fontWeight: '700',
      color: theme.colors.primary,
    },
    speedLabel: {
      fontSize: moderateScale(10),
      color: theme.colors.onSurfaceVariant,
      marginTop: verticalScale(2),
    },
    spacer: {
      minWidth: moderateScale(48),
      marginLeft: scale(24),
    },
  });

export default BottomControlBar;
