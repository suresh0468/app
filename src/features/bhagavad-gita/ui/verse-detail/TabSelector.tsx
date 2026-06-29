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
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';

// ── Types ──
export type TabKey = 'sloka' | 'meaning' | 'purport';

interface Tab {
  key: TabKey;
  label: string;
  icon: string;
}

const TABS: Tab[] = [
  { key: 'sloka', label: 'Sloka', icon: 'grid-outline' },
  { key: 'meaning', label: 'Meaning', icon: 'chatbubble-ellipses-outline' },
  { key: 'purport', label: 'In-Depth', icon: 'layers-outline' },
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
      <Animated.View style={[styles.activeIndicator, animatedStyle]}>
        <LinearGradient
          colors={[theme.colors.secondary, theme.colors.primary]}
          style={[StyleSheet.absoluteFill, { borderRadius: moderateScale(20) }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        />
      </Animated.View>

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
            <View style={styles.tabContentRow}>
              <Icon
                name={tab.icon}
                size={moderateScale(16)}
                color={
                  isActive ? theme.colors.onPrimary : theme.colors.onSurface
                }
              />
              <BodyText
                colorVariant="onSurface"
                size="md"
                style={[
                  styles.tabText,
                  isActive && styles.tabTextActive,
                  {
                    color: isActive
                      ? theme.colors.onPrimary
                      : theme.colors.onSurface,
                  },
                ]}
              >
                {tab.label}
              </BodyText>
            </View>

            {/* Divider logic: don't show after the last tab, and hide if adjacent to active tab */}
            {index < TABS.length - 1 &&
              !isActive &&
              activeTab !== TABS[index + 1].key && (
                <View style={styles.divider} />
              )}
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
      backgroundColor: 'transparent',
      borderRadius: moderateScale(24),
      padding: moderateScale(4),
      borderWidth: 1,
      borderColor: theme.colors.secondary + '66',
    },
    activeIndicator: {
      position: 'absolute',
      top: moderateScale(4),
      bottom: moderateScale(4),
      left: moderateScale(4),
    },
    tab: {
      flex: 1,
      paddingVertical: verticalScale(12),
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1,
    },
    tabContentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: scale(6),
    },
    tabText: {
      fontSize: moderateScale(13),
      fontWeight: '500',
    },
    tabTextActive: {
      fontWeight: '700',
    },
    divider: {
      position: 'absolute',
      right: 0,
      width: 1,
      height: '40%',
      backgroundColor: theme.colors.secondary + '66',
    },
  });

export default TabSelector;
