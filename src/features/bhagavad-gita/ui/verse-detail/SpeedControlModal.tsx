import React, { useRef, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Modal,
  PanResponder,
} from 'react-native';
import {
  scale,
  verticalScale,
  moderateScale,
} from '@src/shared/lib/ui-scaling';
import { SPEED_PRESETS, MIN_RATE, MAX_RATE } from '../../model/useTts';

import { TitleText, BodyText, LabelText } from '@src/shared/ui/typography';
import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';
// ── Custom Slider (PanResponder-based, no external packages) ──
interface CustomSliderProps {
  value: number;
  min: number;
  max: number;
  onValueChange: (value: number) => void;
}

const CustomSlider = ({
  value,
  min,
  max,
  onValueChange,
}: CustomSliderProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  const trackRef = useRef<View>(null);
  const trackXRef = useRef(0);
  const trackWidthRef = useRef(0);

  // Keep callback in a ref so the PanResponder closure is never stale.
  const onChangeRef = useRef(onValueChange);
  onChangeRef.current = onValueChange;

  const rateFromPageX = useCallback(
    (pageX: number) => {
      const px = pageX - trackXRef.current;
      const ratio = Math.max(0, Math.min(1, px / (trackWidthRef.current || 1)));
      return Math.round((min + ratio * (max - min)) * 100) / 100;
    },
    [min, max],
  );

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: e =>
        onChangeRef.current(rateFromPageX(e.nativeEvent.pageX)),
      onPanResponderMove: e =>
        onChangeRef.current(rateFromPageX(e.nativeEvent.pageX)),
    }),
  ).current;

  const fraction = (value - min) / (max - min);

  const onTrackLayout = () => {
    trackRef.current?.measure((_x, _y, width, _h, pageX) => {
      trackXRef.current = pageX;
      trackWidthRef.current = width;
    });
  };

  return (
    <View
      ref={trackRef}
      style={styles.sliderContainer}
      onLayout={onTrackLayout}
      {...panResponder.panHandlers}
    >
      {/* Track background */}
      <View style={styles.sliderTrack} />
      {/* Filled portion */}
      <View style={[styles.sliderFill, { width: `${fraction * 100}%` }]} />
      {/* Thumb */}
      <View style={[styles.sliderThumb, { left: `${fraction * 100}%` }]} />
    </View>
  );
};

// ── Speed Control Modal ──
interface SpeedControlModalProps {
  visible: boolean;
  rate: number;
  onClose: () => void;
  onSetRate: (rate: number) => void;
  onIncrement: () => void;
  onDecrement: () => void;
}

const SpeedControlModal = ({
  visible,
  rate,
  onClose,
  onSetRate,
  onIncrement,
  onDecrement,
}: SpeedControlModalProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  return (
    <Modal
      visible={visible}
      statusBarTranslucent={true}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1} style={styles.modalSheet}>
          {/* Drag handle */}
          <View style={styles.modalHandle} />

          <TitleText size="md" colorVariant="primary" style={styles.modalTitle}>
            Speech Speed
          </TitleText>

          {/* Current speed badge + step buttons */}
          <View style={styles.speedRow}>
            <TouchableOpacity
              onPress={onDecrement}
              style={styles.speedStepBtn}
              activeOpacity={0.7}
            >
              <BodyText
                size="md"
                colorVariant="onSurface"
                style={styles.speedStepText}
              >
                −
              </BodyText>
            </TouchableOpacity>

            <View style={styles.speedValueBadge}>
              <BodyText
                size="md"
                colorVariant="onSurface"
                style={styles.speedValueText}
              >
                {rate.toFixed(2)}x
              </BodyText>
            </View>

            <TouchableOpacity
              onPress={onIncrement}
              style={styles.speedStepBtn}
              activeOpacity={0.7}
            >
              <BodyText
                size="md"
                colorVariant="onSurface"
                style={styles.speedStepText}
              >
                +
              </BodyText>
            </TouchableOpacity>
          </View>

          {/* Custom slider */}
          <CustomSlider
            value={rate}
            min={MIN_RATE}
            max={MAX_RATE}
            onValueChange={onSetRate}
          />
          <View style={styles.sliderLabels}>
            <LabelText
              size="md"
              colorVariant="secondary"
              style={styles.sliderLabelText}
            >
              {MIN_RATE}
            </LabelText>
            <LabelText
              size="md"
              colorVariant="secondary"
              style={styles.sliderLabelText}
            >
              {MAX_RATE}
            </LabelText>
          </View>

          {/* Preset buttons */}
          <View style={styles.presetRow}>
            {SPEED_PRESETS.map(preset => {
              const isActive = Math.abs(rate - preset.value) < 0.01;
              return (
                <TouchableOpacity
                  key={preset.label}
                  onPress={() => onSetRate(preset.value)}
                  style={[styles.presetBtn, isActive && styles.presetBtnActive]}
                  activeOpacity={0.7}
                >
                  <BodyText
                    size="md"
                    colorVariant="onSurface"
                    style={[
                      styles.presetBtnText,
                      isActive && styles.presetBtnTextActive,
                    ]}
                  >
                    {preset.label} ({preset.value})
                  </BodyText>
                </TouchableOpacity>
              );
            })}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

// ── Styles ──
const getStyles = (theme: AppTheme) =>
  StyleSheet.create({
    // Modal
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.35)',
      justifyContent: 'flex-end',
    },
    modalSheet: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: moderateScale(20),
      borderTopRightRadius: moderateScale(20),
      paddingHorizontal: scale(24),
      paddingTop: verticalScale(10),
      paddingBottom: verticalScale(30),
      alignItems: 'center',
    },
    modalHandle: {
      width: scale(36),
      height: verticalScale(4),
      borderRadius: 2,
      backgroundColor: theme.colors.surface,
      marginBottom: verticalScale(16),
    },
    modalTitle: {
      fontSize: moderateScale(16),
      fontWeight: '700',
      color: theme.colors.onSurface,
      marginBottom: verticalScale(18),
    },

    // Speed row (−  badge  +)
    speedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: scale(16),
      marginBottom: verticalScale(20),
    },
    speedStepBtn: {
      width: moderateScale(36),
      height: moderateScale(36),
      borderRadius: moderateScale(18),
      backgroundColor: theme.colors.surface,
      justifyContent: 'center',
      alignItems: 'center',
    },
    speedStepText: {
      fontSize: moderateScale(18),
      fontWeight: '600',
      color: theme.colors.onSurface,
    },
    speedValueBadge: {
      backgroundColor: theme.colors.secondary,
      borderRadius: moderateScale(10),
      paddingHorizontal: scale(18),
      paddingVertical: verticalScale(6),
      minWidth: scale(75),
      alignItems: 'center',
    },
    speedValueText: {
      fontSize: moderateScale(15),
      fontWeight: '700',
      color: theme.colors.onSurface,
    },

    // Custom slider
    sliderContainer: {
      width: '100%',
      height: moderateScale(36),
      justifyContent: 'center',
      marginBottom: verticalScale(4),
    },
    sliderTrack: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: moderateScale(4),
      borderRadius: 2,
      backgroundColor: theme.colors.surface,
    },
    sliderFill: {
      position: 'absolute',
      left: 0,
      height: moderateScale(4),
      borderRadius: 2,
      backgroundColor: theme.colors.primary,
    },
    sliderThumb: {
      position: 'absolute',
      width: moderateScale(22),
      height: moderateScale(22),
      borderRadius: moderateScale(11),
      backgroundColor: theme.colors.primary,
      marginLeft: -moderateScale(11), // center thumb on position
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 3,
    },
    sliderLabels: {
      width: '100%',
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: verticalScale(18),
    },
    sliderLabelText: {
      fontSize: moderateScale(11),
      color: theme.colors.onSurfaceVariant,
    },

    // Preset buttons
    presetRow: {
      flexDirection: 'row',
      gap: scale(10),
    },
    presetBtn: {
      flex: 1,
      paddingVertical: verticalScale(8),
      borderRadius: moderateScale(10),
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.surface,
      alignItems: 'center',
    },
    presetBtnActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    presetBtnText: {
      fontSize: moderateScale(12),
      fontWeight: '500',
      color: theme.colors.onSurfaceVariant,
    },
    presetBtnTextActive: {
      color: theme.colors.onSurface,
      fontWeight: '600',
    },
  });

export default SpeedControlModal;
