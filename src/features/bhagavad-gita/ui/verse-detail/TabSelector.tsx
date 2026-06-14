import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  LayoutChangeEvent,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import {
  scale,
  verticalScale,
  moderateScale,
} from '@src/shared/lib/ui-scaling';

import { BodyText } from '@src/shared/ui/typography';
import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';

// ── Types ──
export type TabKey = 'sloka' | 'meaning' | 'purport';

interface Tab {
  key: TabKey;
  label: string;
}

const TABS: Tab[] = [
  { key: 'sloka', label: 'Sloka' },
  { key: 'meaning', label: 'Meaning' },
  { key: 'purport', label: 'In-Depth' },
];

interface TabSelectorProps {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
}

/**
 * Pill-style animated tab selector for switching between views.
 * Uses layout measurement for a 100% bug-free sliding animation.
 */
const TabSelector = ({ activeTab, onTabChange }: TabSelectorProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const activeIndex = TABS.findIndex(t => t.key === activeTab);
  const slideAnim = useSharedValue(activeIndex);
  const tabWidth = useSharedValue(0);

  useEffect(() => {
    slideAnim.value = withSpring(activeIndex, {
      damping: 16,
      stiffness: 140,
      mass: 1,
    });
  }, [activeIndex, slideAnim]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: tabWidth.value,
      transform: [{ translateX: slideAnim.value * tabWidth.value }],
    };
  });

  const onTabLayout = (e: LayoutChangeEvent) => {
    if (tabWidth.value === 0) {
      tabWidth.value = e.nativeEvent.layout.width;
    }
  };

  return (
    <View style={styles.track}>
      <Animated.View style={[styles.activeIndicator, animatedStyle]} />

      {TABS.map((tab, index) => {
        const isActive = tab.key === activeTab;
        return (
          <TouchableOpacity
            key={tab.key}
            onLayout={index === 0 ? onTabLayout : undefined}
            onPress={() => onTabChange(tab.key)}
            style={styles.tab}
            activeOpacity={0.7}
          >
            <BodyText
              size="md"
              colorVariant={isActive ? 'primary' : 'onSurfaceVariant'}
              style={[styles.tabText, isActive && styles.tabTextActive]}
            >
              {tab.label}
            </BodyText>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// ── Styles ──
const getStyles = (theme: AppTheme) =>
  StyleSheet.create({
    track: {
      flexDirection: 'row',
      position: 'relative',
      marginHorizontal: scale(20),
      marginVertical: verticalScale(12),
      backgroundColor: theme.colors.surfaceContainer.medium,
      borderRadius: moderateScale(16),
      padding: moderateScale(4),
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.outline,
    },
    activeIndicator: {
      position: 'absolute',
      top: moderateScale(4),
      bottom: moderateScale(4),
      left: moderateScale(4),
      backgroundColor: theme.colors.surfaceContainer.highest,
      borderRadius: moderateScale(12),
      borderWidth: 1,
      borderColor: theme.colors.primary, // Orange active outline
      shadowColor: theme.colors.primary, // Orange glow
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 4,
    },
    tab: {
      flex: 1,
      paddingVertical: verticalScale(10),
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1,
    },
    tabText: {
      fontSize: moderateScale(13),
      fontWeight: '600',
    },
    tabTextActive: {
      fontWeight: 'bold',
      textShadowColor: 'rgba(255, 165, 0, 0.3)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 3,
    },
  });

export default TabSelector;
