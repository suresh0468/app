import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Image } from 'react-native';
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

const imgSource =
  'https://wsrv.nl/?url=blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj7WYxlv_ZlFD09jw7JS4GnRQsZjWpWlTI5T-XLT5HjVsLL_Vt1hBgwGuU5FlPVWxT8cwKt6nwckdHtIgWjRjlmLTvVur-LvhPNkd8QFXtdhT52UB2Iox4SZO6ZD1gbJewbewU6oMMSJiDkKuE5ho-5lKvRR_T5Ufw-kCxdjyKI2iNPuo_X4lIR_ZFzIr8/s800/bhagavadgita-6.jpg';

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
    <View style={styles.container}>
      <View style={styles.imageWrapper}>
        <Image
          source={{
            uri: imgSource,
          }}
          style={styles.topImage}
        />
        <LinearGradient
          colors={['transparent', theme.colors.surface]}
          style={styles.gradient}
          locations={[0.2, 1]}
        />
      </View>

      <View style={styles.headerContainer}>
        <StatusBarCover style={styles.statusBar} />
        <Header
          chapterNumber={verse.chapterNumber}
          onBack={() => navigation.goBack()}
        />
      </View>

      <View style={styles.contentContainer}>
        {activeTab === 'sloka' && (
          <View style={styles.tabContent}>
            <HighlightedText
              id="verse"
              text={verse.text}
              currentId={currentId}
              highlightRange={highlightRange}
              style={styles.slokaText}
            />
          </View>
        )}

        {activeTab === 'meaning' && (
          <View style={styles.tabContent}>
            <TeleprompterView
              text={verse.meaning}
              currentId={currentId}
              activeId="meaning"
              highlightRange={highlightRange}
            />
          </View>
        )}

        {activeTab === 'purport' && (
          <View style={styles.tabContent}>
            <TeleprompterView
              text={verse.explanation}
              currentId={currentId}
              activeId="purport"
              highlightRange={highlightRange}
            />
          </View>
        )}
      </View>

      <View style={styles.bottomSection}>
        <TabSelector activeTab={activeTab} onTabChange={handleTabChange} />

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
      </View>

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
    imageWrapper: {
      height: '45%',
    },
    topImage: {
      flex: 1,
      width: '100%',
      resizeMode: 'cover',
    },
    gradient: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: verticalScale(200),
    },
    headerContainer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10,
    },
    statusBar: {
      backgroundColor: 'transparent',
    },
    contentContainer: {
      flex: 1,
      paddingHorizontal: scale(20),
      marginBottom: verticalScale(20),
    },
    tabContent: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    bottomSection: {
      gap: verticalScale(5),
    },
    sectionLabel: {
      fontSize: moderateScale(11),
      fontWeight: '800',
      textAlign: 'center',
      letterSpacing: 2.5,
      marginBottom: verticalScale(32),
    },
    slokaText: {
      fontSize: moderateScale(22),
      fontWeight: 'bold',
      color: theme.colors.onSurface,
      textAlign: 'center',
      lineHeight: moderateScale(34),
    },
  });

export default VerseDetailScreen;
