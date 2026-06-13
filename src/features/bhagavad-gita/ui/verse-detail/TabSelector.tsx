import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import {
  scale,
  verticalScale,
  moderateScale} from '@src/shared/lib/ui-scaling';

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
 * Pill-style tab selector for switching between Sloka, Meaning, and In-Depth views.
 */
const TabSelector = ({ activeTab, onTabChange }: TabSelectorProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  return (
  <View style={styles.container}>
    <View style={styles.track}>
      {TABS.map(tab => {
        const isActive = tab.key === activeTab;
        return (
          <TouchableOpacity
            key={tab.key}
            onPress={() => onTabChange(tab.key)}
            style={[styles.tab, isActive && styles.tabActive]}
            activeOpacity={0.7}
          >
            <BodyText size="md" colorVariant="onSurface" style={[styles.tabText, isActive && styles.tabTextActive]}>
              {tab.label}
            </BodyText>
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
  );
};

// ── Styles ──
const getStyles = (theme: AppTheme) => StyleSheet.create({
  container: {
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(8)},
  track: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surfaceContainer.medium,
    borderRadius: moderateScale(12),
    padding: moderateScale(3)},
  tab: {
    flex: 1,
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center'},
  tabActive: {
    backgroundColor: theme.colors.surfaceContainer.medium,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2},
  tabText: {
    fontSize: moderateScale(13),
    fontWeight: '500',
    color: theme.colors.onSurfaceVariant},
  tabTextActive: {
    fontWeight: '700',
    color: theme.colors.onSurface}});

export default TabSelector;
