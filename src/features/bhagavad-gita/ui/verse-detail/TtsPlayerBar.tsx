import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { verticalScale, moderateScale } from '@src/shared/lib/ui-scaling';
import { TtsStatus, TtsEngineState } from '../../model/useTts';
import COLORS from './colors';

// ── Types ──
export interface TtsPlayerBarProps {
  id: string;
  text: string;
  currentId: string | null;
  status: TtsStatus;
  engineState: TtsEngineState;
  onPlay: (id: string, text: string) => void;
  onPause: () => void;
  onResume: () => void;
  style?: any;
}

// ── Component ──
const TtsPlayerBar = ({
  id,
  text,
  currentId,
  status,
  engineState,
  onPlay,
  onPause,
  onResume,
  style,
}: TtsPlayerBarProps) => {
  const isActive = currentId === id;
  const isInitializing = engineState === 'initializing';
  const isEngineError = engineState === 'error';

  // Derive what this specific bar should show:
  //  - Not active → always show ▶ Play (another section owns the engine)
  //  - Active + playing → show ⏸ Pause
  //  - Active + paused  → show ▶ Resume
  //  - Active + idle    → show ▶ Play (finished naturally)
  const barStatus: TtsStatus = isActive ? status : 'idle';

  const handlePress = () => {
    if (isInitializing) return; // ignore taps while engine boots

    if (barStatus === 'playing') {
      onPause();
    } else if (barStatus === 'paused') {
      onResume();
    } else {
      // 'idle' — start fresh from the beginning
      onPlay(id, text);
    }
  };

  const showPauseIcon = barStatus === 'playing';

  return (
    <View style={[styles.playerBarContainer, style]}>
      <TouchableOpacity
        onPress={handlePress}
        style={[styles.playBtn, isEngineError && styles.playBtnDisabled]}
        activeOpacity={isInitializing ? 1 : 0.7}
      >
        {isInitializing ? (
          // ⏳ Loading spinner while engine initializes
          <ActivityIndicator size="small" color={COLORS.white} />
        ) : showPauseIcon ? (
          // ⏸ Pause icon
          <View style={styles.pauseIconContainer}>
            <View style={styles.pauseBar} />
            <View style={styles.pauseBar} />
          </View>
        ) : (
          // ▶ Play / Resume icon
          <View style={styles.playIcon} />
        )}
      </TouchableOpacity>
    </View>
  );
};

// ── Styles ──
const styles = StyleSheet.create({
  playerBarContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    backgroundColor: '#FAF8F5',
  },
  playBtn: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
    backgroundColor: COLORS.olive,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playBtnDisabled: {
    opacity: 0.4,
  },
  playIcon: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: moderateScale(12),
    borderRightWidth: 0,
    borderBottomWidth: moderateScale(8),
    borderTopWidth: moderateScale(8),
    borderLeftColor: COLORS.white,
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
    borderTopColor: 'transparent',
    marginLeft: moderateScale(4), // visual center adjustment
  },
  pauseIconContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: moderateScale(12),
    height: moderateScale(14),
  },
  pauseBar: {
    width: moderateScale(4),
    height: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 1,
  },
});

export default TtsPlayerBar;
