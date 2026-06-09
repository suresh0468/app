import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import {
  scale,
  verticalScale,
  moderateScale,
} from '@src/shared/lib/ui-scaling';
import COLORS from './colors';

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
const TabSelector = ({ activeTab, onTabChange }: TabSelectorProps) => (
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
            <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

// ── Styles ──
const styles = StyleSheet.create({
  container: {
    paddingHorizontal: scale(24),
    paddingVertical: verticalScale(8),
  },
  track: {
    flexDirection: 'row',
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: moderateScale(12),
    padding: moderateScale(3),
  },
  tab: {
    flex: 1,
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  tabText: {
    fontSize: moderateScale(13),
    fontWeight: '500',
    color: COLORS.textLight,
  },
  tabTextActive: {
    fontWeight: '700',
    color: COLORS.textDark,
  },
});

export default TabSelector;
