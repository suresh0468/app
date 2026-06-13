import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {
  scale,
  verticalScale,
  moderateScale,
} from '@src/shared/lib/ui-scaling';
import { TtsStatus, TtsEngineState } from '../../model/useTts';

import { BodyText, LabelText } from '@src/shared/ui/typography';
import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';
// ── Types ──
export interface BottomControlBarProps {
  status: TtsStatus;
  engineState: TtsEngineState;
  rate: number;
  onPlay: () => void;
  onPause: () => void;
  onResume: () => void;
  onSpeedPress: () => void;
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
}: BottomControlBarProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  const isInitializing = engineState === 'initializing';
  const isEngineError = engineState === 'error';
  const isPlaying = status === 'playing';
  const isPaused = status === 'paused';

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
      {/* Speed button */}
      <TouchableOpacity
        onPress={onSpeedPress}
        style={styles.speedButton}
        activeOpacity={0.7}
      >
        <BodyText size="md" colorVariant="onSurface" style={styles.speedText}>
          {rate.toFixed(1)}x
        </BodyText>
        <LabelText size="md" colorVariant="secondary" style={styles.speedLabel}>
          Speed
        </LabelText>
      </TouchableOpacity>

      {/* Play / Pause button (large) */}
      <TouchableOpacity
        onPress={handlePlayPress}
        style={[styles.playButton, isEngineError && styles.playButtonDisabled]}
        activeOpacity={isInitializing ? 1 : 0.7}
      >
        {isInitializing ? (
          <ActivityIndicator size="small" color={theme.colors.onSurface} />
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
  );
};

// ── Styles ──
const getStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: verticalScale(12),
      paddingHorizontal: scale(24),
      backgroundColor: theme.colors.surface,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.colors.outline,
    },
    playButton: {
      width: moderateScale(56),
      height: moderateScale(56),
      borderRadius: moderateScale(28),
      backgroundColor: theme.colors.secondary,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 4,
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
      borderLeftColor: theme.colors.surfaceContainer.medium,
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
      backgroundColor: theme.colors.surfaceContainer.medium,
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
      color: theme.colors.secondary,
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
