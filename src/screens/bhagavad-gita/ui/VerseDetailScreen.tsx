import React, { useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  FadeInDown,
  LinearTransition,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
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
import { StatusBarCover } from '@src/shared/ui/layout';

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
    seekTo,
  } = useTts();

  if (engineError) {
    console.error('TTS Engine Error:', engineError);
  }

  const handleTabChange = useCallback(
    (tab: TabKey) => {
      if (tab !== activeTab) {
        stop();
        setActiveTab(tab);
      }
    },
    [activeTab, stop],
  );

  const handlePlay = useCallback(() => {
    const config = getTtsConfig(activeTab, verse);
    play(config.id, config.text);
  }, [activeTab, verse, play]);

  // Calculate reading progress percentage
  const getActiveText = () => {
    switch (activeTab) {
      case 'sloka':
        return verse.text || '';
      case 'meaning':
        return verse.meaning || '';
      case 'purport':
        return verse.explanation || '';
      default:
        return '';
    }
  };

  const activeTextLength = getActiveText().length || 1;
  const progress = !highlightRange
    ? 0
    : Math.min((highlightRange.end / activeTextLength) * 100, 100);

  return (
    <>
      <StatusBarCover style={styles.statusBar} />

      <View style={styles.container}>
        {/* Deep base background */}
        <View style={styles.baseBackground} />
        {/* Divine Ambient Glow */}
        <LinearGradient
          colors={[theme.colors.primary, theme.colors.surface]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.8 }}
          style={styles.ambientGlow}
        />
        {/* ── Header ── */}
        <Header
          chapterNumber={verse.chapterNumber}
          onBack={() => navigation.goBack()}
        />

        {/* ── Content ── */}
        <Animated.ScrollView
          style={styles.contentContainer}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* ── Sloka (always visible at top) ── */}
          <Animated.View
            layout={LinearTransition.springify()}
            style={styles.slokaCard}
          >
            <View style={styles.slokaBaseBackground} />
            <LinearGradient
              colors={[theme.colors.primary, 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.slokaAmbientGlow}
            />
            <LabelText
              size="md"
              colorVariant="secondary"
              style={styles.slokaLabel}
            >
              SLOKA
            </LabelText>
            {activeTab === 'sloka' ? (
              <HighlightedText
                id="verse"
                text={verse.text}
                currentId={currentId}
                highlightRange={highlightRange}
                style={styles.slokaText}
              />
            ) : (
              <BodyText
                size="md"
                colorVariant="onSurface"
                style={styles.slokaText}
              >
                {verse.text}
              </BodyText>
            )}
          </Animated.View>

          {/* ── Tab-specific content ── */}
          {activeTab === 'sloka' && !!verse.transliteration && (
            <Animated.View
              entering={FadeInDown.duration(400).springify().delay(50)}
              layout={LinearTransition.springify()}
              style={styles.transliterationCard}
            >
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
            </Animated.View>
          )}

          {activeTab === 'meaning' && (
            <Animated.View
              entering={FadeInDown.duration(400).springify().delay(50)}
              layout={LinearTransition.springify()}
              style={styles.teleprompterCard}
            >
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
            </Animated.View>
          )}

          {activeTab === 'purport' && (
            <Animated.View
              entering={FadeInDown.duration(400).springify().delay(50)}
              layout={LinearTransition.springify()}
              style={styles.teleprompterCard}
            >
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
            </Animated.View>
          )}
        </Animated.ScrollView>

        {/* ── Tab Selector ── */}
        <TabSelector activeTab={activeTab} onTabChange={handleTabChange} />

        {/* ── Bottom Controls ── */}
        <BottomControlBar
          status={status}
          engineState={engineState}
          rate={rate}
          progress={progress}
          onPlay={handlePlay}
          onPause={pause}
          onResume={resume}
          onSeek={percent => seekTo(percent, getActiveText())}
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
    </>
  );
};

// ── Styles ──
const getStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      gap: verticalScale(10),
    },
    statusBar: {
      backgroundColor: theme.colors.surface,
    },
    contentContainer: {
      flex: 1,
    },
    scrollContent: {
      flex: 1,
      paddingHorizontal: scale(20),
    },
    baseBackground: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.colors.surface,
    },
    ambientGlow: {
      ...StyleSheet.absoluteFill,
      opacity: 0.12,
    },
    slokaBaseBackground: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.colors.surfaceContainer.highest,
    },
    slokaAmbientGlow: {
      ...StyleSheet.absoluteFill,
      opacity: 0.08,
    },

    // ── Sloka card (always visible) ──
    slokaCard: {
      backgroundColor: theme.colors.surfaceContainer.highest,
      borderRadius: moderateScale(24),
      marginBottom: verticalScale(16),
      borderWidth: 1,
      borderColor: theme.colors.outline,
      borderTopWidth: 1.5,
      borderTopColor: 'rgba(255, 255, 255, 0.12)',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.3,
      shadowRadius: 15,
      elevation: 8,
      overflow: 'hidden',
      paddingVertical: verticalScale(24),
      paddingHorizontal: scale(20),
    },
    slokaLabel: {
      fontSize: moderateScale(11),
      fontWeight: '800',
      color: theme.colors.primary,
      textAlign: 'center',
      letterSpacing: 2.5,
      marginBottom: verticalScale(16),
      textShadowColor: 'rgba(255, 165, 0, 0.3)',
      textShadowOffset: { width: 0, height: 2 },
      textShadowRadius: 4,
    },
    slokaText: {
      fontSize: moderateScale(20),
      fontWeight: 'bold',
      color: theme.colors.onSurface,
      textAlign: 'center',
      lineHeight: moderateScale(30),
    },

    // ── Transliteration card (sloka tab only) ──
    transliterationCard: {
      backgroundColor: theme.colors.surfaceContainer.medium,
      borderRadius: moderateScale(20),
      marginBottom: verticalScale(16),
      borderWidth: 1,
      borderColor: theme.colors.outline,
      borderTopWidth: 1.5,
      borderTopColor: 'rgba(255, 255, 255, 0.08)',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.2,
      shadowRadius: 10,
      elevation: 4,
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
      fontWeight: '800',
      color: theme.colors.primary,
      textAlign: 'center',
      letterSpacing: 2.5,
      marginBottom: verticalScale(8),
      textShadowColor: 'rgba(255, 165, 0, 0.2)',
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 3,
    },

    // ── Teleprompter card (meaning/purport tabs) ──
    teleprompterCard: {
      backgroundColor: theme.colors.surfaceContainer.medium,
      borderRadius: moderateScale(20),
      marginBottom: verticalScale(16),
      borderWidth: 1,
      borderColor: theme.colors.outline,
      borderTopWidth: 1.5,
      borderTopColor: 'rgba(255, 255, 255, 0.08)',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.2,
      shadowRadius: 10,
      elevation: 4,
      paddingTop: verticalScale(20),
      overflow: 'hidden',
      flex: 1,
    },
  });

export default VerseDetailScreen;
