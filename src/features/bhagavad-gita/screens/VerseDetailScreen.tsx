import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Verse } from '../types';
import { scale, verticalScale } from '@src/utils/scalingUI';
import useTts from '@src/hooks/useTts';
import {
  COLORS,
  Header,
  VerseDetailCard,
  MeaningSection,
  TransliterationSection,
  PurportSection,
  EngineErrorBanner,
  SpeedControlModal,
} from '../components/verse-detail';

type RootStackParamList = {
  VerseDetail: { verse: Verse };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type VerseDetailRouteProp = RouteProp<RootStackParamList, 'VerseDetail'>;

const VerseDetailScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<VerseDetailRouteProp>();
  const { verse } = route.params;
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
    rate,
    setRate,
    incrementRate,
    decrementRate,
  } = useTts();

  const playerProps = {
    currentId,
    status,
    engineState,
    onPlay: play,
    onPause: pause,
    onResume: resume,
  };

  return (
    <View style={styles.container}>
      <Header
        chapterNumber={verse.chapterNumber}
        verseNumber={verse.verseNumber}
        rate={rate}
        onBack={() => navigation.goBack()}
        onSpeedPress={() => setSpeedModalVisible(true)}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {engineState === 'error' && engineError && (
          <EngineErrorBanner error={engineError} onRetry={retryInit} />
        )}

        <VerseDetailCard
          text={verse.text}
          currentId={currentId}
          highlightRange={highlightRange}
          playerProps={playerProps}
        />

        {!!verse.transliteration && (
          <TransliterationSection
            transliteration={verse.transliteration}
            currentId={currentId}
            highlightRange={highlightRange}
          />
        )}

        <MeaningSection
          meaning={verse.meaning}
          currentId={currentId}
          highlightRange={highlightRange}
          playerProps={playerProps}
        />

        <PurportSection
          explanation={verse.explanation}
          currentId={currentId}
          highlightRange={highlightRange}
          playerProps={playerProps}
        />
      </ScrollView>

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

// ── Styles (screen-level layout only) ──
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundPrimary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(10),
    paddingTop: verticalScale(20),
  },
});

export default VerseDetailScreen;
