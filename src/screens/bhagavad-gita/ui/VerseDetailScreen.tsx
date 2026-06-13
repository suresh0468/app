import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  scale,
  verticalScale,
  moderateScale,
} from '@src/shared/lib/ui-scaling';
import {
  Verse,
  useTts,
  Header,
  EngineErrorBanner,
  SpeedControlModal,
  HighlightedText,
  TeleprompterView,
  TabSelector,
  BottomControlBar,
} from '@src/features/bhagavad-gita';
import type { TabKey } from '@src/features/bhagavad-gita';

import { BhagavadGitaStackParamList } from '@src/app/navigation/BhagavadGeethaStack';

import { BodyText, LabelText } from '@src/shared/ui/typography';
import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';

type NavigationProp = NativeStackNavigationProp<BhagavadGitaStackParamList>;
type VerseDetailRouteProp = RouteProp<
  BhagavadGitaStackParamList,
  'VerseDetail'
>;

/**
 * Maps each tab to the TTS id + text that should be spoken for it.
 */
const getTtsConfig = (tab: TabKey, verse: Verse) => {
  switch (tab) {
    case 'sloka':
      return { id: 'verse', text: verse.text };
    case 'meaning':
      return { id: 'meaning', text: verse.meaning };
    case 'purport':
      return { id: 'purport', text: verse.explanation };
  }
};

const VerseDetailScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<VerseDetailRouteProp>();
  const { verse } = route.params;
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const [activeTab, setActiveTab] = useState<TabKey>('sloka');
  const [speedModalVisible, setSpeedModalVisible] = useState(false);

  const {
    engineState,
    engineError,
    retryInit,
    currentId,
    status,
    highlightRange,
    play,
    pause,
    resume,
    stop,
    rate,
    setRate,
    incrementRate,
    decrementRate,
  } = useTts();

  // When switching tabs, stop any ongoing TTS.
  const handleTabChange = useCallback(
    (tab: TabKey) => {
      if (tab !== activeTab) {
        stop();
        setActiveTab(tab);
      }
    },
    [activeTab, stop],
  );

  // Play handler — reads the text for the currently active tab.
  const handlePlay = useCallback(() => {
    const config = getTtsConfig(activeTab, verse);
    play(config.id, config.text);
  }, [activeTab, verse, play]);

  return (
    <View style={styles.container}>
      {/* ── Header ── */}
      <Header
        chapterNumber={verse.chapterNumber}
        verseNumber={verse.verseNumber}
        rate={rate}
        onBack={() => navigation.goBack()}
        onSpeedPress={() => setSpeedModalVisible(true)}
      />

      {/* ── Content ── */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {engineState === 'error' && engineError && (
          <EngineErrorBanner error={engineError} onRetry={retryInit} />
        )}

        {/* ── Sloka (always visible at top) ── */}
        <View style={styles.slokaCard}>
          <LabelText
            size="md"
            colorVariant="secondary"
            style={styles.slokaLabel}
          >
            SLOKA
          </LabelText>
          {activeTab === 'sloka' ? (
            // Highlighted word-by-word when sloka tab is active
            <HighlightedText
              id="verse"
              text={verse.text}
              currentId={currentId}
              highlightRange={highlightRange}
              style={styles.slokaText}
            />
          ) : (
            // Static display when other tabs are active
            <BodyText
              size="md"
              colorVariant="onSurface"
              style={styles.slokaText}
            >
              {verse.text}
            </BodyText>
          )}
        </View>

        {/* ── Tab-specific content ── */}
        {activeTab === 'sloka' && !!verse.transliteration && (
          <View style={styles.transliterationCard}>
            <LabelText
              size="md"
              colorVariant="secondary"
              style={styles.sectionLabel}
            >
              TRANSLITERATION
            </LabelText>
            <BodyText
              size="md"
              colorVariant="onSurface"
              style={styles.transliterationText}
            >
              {verse.transliteration}
            </BodyText>
          </View>
        )}

        {activeTab === 'meaning' && (
          <View style={styles.teleprompterCard}>
            <LabelText
              size="md"
              colorVariant="secondary"
              style={styles.sectionLabel}
            >
              MEANING
            </LabelText>
            <TeleprompterView
              text={verse.meaning}
              currentId={currentId}
              activeId="meaning"
              highlightRange={highlightRange}
            />
          </View>
        )}

        {activeTab === 'purport' && (
          <View style={styles.teleprompterCard}>
            <LabelText
              size="md"
              colorVariant="secondary"
              style={styles.sectionLabel}
            >
              IN-DEPTH MEANING
            </LabelText>
            <TeleprompterView
              text={verse.explanation}
              currentId={currentId}
              activeId="purport"
              highlightRange={highlightRange}
            />
          </View>
        )}
      </ScrollView>

      {/* ── Tab Selector ── */}
      <TabSelector activeTab={activeTab} onTabChange={handleTabChange} />

      {/* ── Bottom Controls ── */}
      <BottomControlBar
        status={status}
        engineState={engineState}
        rate={rate}
        onPlay={handlePlay}
        onPause={pause}
        onResume={resume}
        onSpeedPress={() => setSpeedModalVisible(true)}
      />

      {/* ── Speed Modal ── */}
      <SpeedControlModal
        visible={speedModalVisible}
        rate={rate}
        onClose={() => setSpeedModalVisible(false)}
        onSetRate={setRate}
        onIncrement={incrementRate}
        onDecrement={decrementRate}
      />
    </View>
  );
};

// ── Styles ──
const getStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.surface,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: scale(20),
      flex: 1,
    },

    // ── Sloka card (always visible) ──
    slokaCard: {
      backgroundColor: theme.colors.surfaceContainer.medium,
      borderRadius: moderateScale(16),
      marginBottom: verticalScale(16),
      borderWidth: 1,
      borderColor: theme.colors.outline,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 8,
      elevation: 2,
      overflow: 'hidden',
      paddingVertical: verticalScale(20),
      paddingHorizontal: scale(20),
    },
    slokaLabel: {
      fontSize: moderateScale(11),
      fontWeight: '700',
      color: theme.colors.primary,
      textAlign: 'center',
      letterSpacing: 2,
      marginBottom: verticalScale(12),
    },
    slokaText: {
      fontSize: moderateScale(20),
      fontWeight: 'bold',
      color: theme.colors.onSurface,
      textAlign: 'center',
      lineHeight: verticalScale(34),
    },

    // ── Transliteration card (sloka tab only) ──
    transliterationCard: {
      backgroundColor: theme.colors.surfaceContainer.medium,
      borderRadius: moderateScale(16),
      marginBottom: verticalScale(16),
      borderWidth: 1,
      borderColor: theme.colors.outline,
      paddingVertical: verticalScale(20),
      paddingHorizontal: scale(20),
    },
    transliterationText: {
      fontSize: moderateScale(15),
      color: theme.colors.onSurfaceVariant,
      textAlign: 'center',
      lineHeight: verticalScale(26),
    },

    // ── Section label ──
    sectionLabel: {
      fontSize: moderateScale(11),
      fontWeight: '700',
      color: theme.colors.primary,
      textAlign: 'center',
      letterSpacing: 2,
      marginBottom: verticalScale(4),
    },

    // ── Teleprompter card (meaning/purport tabs) ──
    teleprompterCard: {
      backgroundColor: theme.colors.surfaceContainer.medium,
      borderRadius: moderateScale(16),
      marginBottom: verticalScale(16),
      borderWidth: 1,
      borderColor: theme.colors.outline,
      paddingTop: verticalScale(20),
      overflow: 'hidden',
      flex: 1,
    },
  });

export default VerseDetailScreen;
