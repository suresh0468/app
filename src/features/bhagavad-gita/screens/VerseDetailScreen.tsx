import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Verse } from '../types';
import { scale, verticalScale, moderateScale } from '@src/utils/scalingUI';
import StatusBarCover from '@src/components/layout/StatusBarCover';
import useTts, { TtsStatus, TtsEngineState, HighlightRange } from '@src/hooks/useTts';

// ── Colors from colors_guide.md ──
const COLORS = {
  backgroundPrimary: '#E8E5DF', // Soft Greige/Sand
  backgroundSecondary: '#D8D2C2', // Soft Beige
  charcoal: '#4A4A4A', // Charcoal
  warmOchre: '#B8860B', // Warm Ochre
  olive: '#8C7D5D', // Olive color matching the play button
  goldenrod: '#DAA520', // Goldenrod
  white: '#FFFFFF',
  cardBackground: '#FAF8F5',
  textDark: '#3A3A3A',
  textMedium: '#5C5C5C',
  textLight: '#7A7A7A',
  border: '#D8D2C2',
};

type RootStackParamList = {
  VerseDetail: { verse: Verse };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type VerseDetailRouteProp = RouteProp<RootStackParamList, 'VerseDetail'>;

// ── TTS Player Bar Component ──
interface TtsPlayerBarProps {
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
        style={[
          styles.playBtn,
          isEngineError && styles.playBtnDisabled,
        ]}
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

// ── Highlighted Text Component ──
// Renders text with the currently spoken word highlighted in real time.
interface HighlightedTextProps {
  id: string;
  text: string;
  currentId: string | null;
  highlightRange: HighlightRange | null;
  style?: any;
  highlightStyle?: any;
}

const HighlightedText = ({
  id,
  text,
  currentId,
  highlightRange,
  style,
  highlightStyle,
}: HighlightedTextProps) => {
  // Only highlight if this section is the active one and a range exists.
  if (!highlightRange || currentId !== id) {
    return <Text style={style}>{text}</Text>;
  }

  const { start, end } = highlightRange;
  // Guard against out-of-bounds indices (can happen on resume edge cases).
  const safeStart = Math.max(0, Math.min(start, text.length));
  const safeEnd = Math.max(safeStart, Math.min(end, text.length));

  const before = text.substring(0, safeStart);
  const word = text.substring(safeStart, safeEnd);
  const after = text.substring(safeEnd);

  return (
    <Text style={style}>
      {before}
      <Text style={[style, styles.highlight, highlightStyle]}>{word}</Text>
      {after}
    </Text>
  );
};

// ── Header Component ──
interface HeaderProps {
  chapterNumber: number;
  verseNumber: number;
  onBack: () => void;
}

const Header = ({ chapterNumber, verseNumber, onBack }: HeaderProps) => (
  <>
    <StatusBarCover style={styles.statusBar} />
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <Text style={styles.backIcon}>‹</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>
        CH. {chapterNumber} {'>'} VERSE {verseNumber}
      </Text>
      <View style={styles.backButton} />
    </View>
  </>
);

// ── Verse Card Component ──
interface VerseCardProps {
  text: string;
  currentId: string | null;
  highlightRange: HighlightRange | null;
  playerProps: Omit<TtsPlayerBarProps, 'id' | 'text' | 'style'>;
}

const VerseCard = ({
  text,
  currentId,
  highlightRange,
  playerProps,
}: VerseCardProps) => (
  <View style={styles.verseCard}>
    <HighlightedText
      id="verse"
      text={text}
      currentId={currentId}
      highlightRange={highlightRange}
      style={styles.verseText}
    />
    <View style={styles.cardDivider} />
    <TtsPlayerBar
      id="verse"
      text={text}
      {...playerProps}
      style={styles.cardPlayerBar}
    />
  </View>
);

// ── Meaning Section Component ──
interface MeaningSectionProps {
  meaning: string;
  currentId: string | null;
  highlightRange: HighlightRange | null;
  playerProps: Omit<TtsPlayerBarProps, 'id' | 'text' | 'style'>;
}

const MeaningSection = ({
  meaning,
  currentId,
  highlightRange,
  playerProps,
}: MeaningSectionProps) => (
  <View style={styles.meaningSection}>
    <Text style={styles.meaningText}>
      <Text style={styles.meaningLabel}>Meaning: </Text>
    </Text>
    <HighlightedText
      id="meaning"
      text={meaning}
      currentId={currentId}
      highlightRange={highlightRange}
      style={styles.meaningText}
    />
    <TtsPlayerBar
      id="meaning"
      text={meaning}
      {...playerProps}
      style={styles.floatingPlayerBar}
    />
  </View>
);

// ── Purport Section Component ──
interface PurportSectionProps {
  explanation: string;
  currentId: string | null;
  highlightRange: HighlightRange | null;
  playerProps: Omit<TtsPlayerBarProps, 'id' | 'text' | 'style'>;
}

const PurportSection = ({
  explanation,
  currentId,
  highlightRange,
  playerProps,
}: PurportSectionProps) => (
  <View style={styles.purportSection}>
    <Text style={styles.purportTitle}>In-Depth Meaning (Purport)</Text>
    <HighlightedText
      id="purport"
      text={explanation}
      currentId={currentId}
      highlightRange={highlightRange}
      style={styles.purportText}
    />
    <View style={styles.cardDivider} />
    <TtsPlayerBar
      id="purport"
      text={explanation}
      {...playerProps}
      style={styles.cardPlayerBar}
    />
  </View>
);

// ── TTS Engine Error Banner ──
interface EngineErrorBannerProps {
  error: string;
  onRetry: () => void;
}

const EngineErrorBanner = ({ error, onRetry }: EngineErrorBannerProps) => (
  <View style={styles.errorBanner}>
    <Text style={styles.errorBannerText}>⚠ {error}</Text>
    <TouchableOpacity onPress={onRetry} style={styles.retryButton}>
      <Text style={styles.retryButtonText}>Retry</Text>
    </TouchableOpacity>
  </View>
);

// ── Main Screen ──
const VerseDetailScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<VerseDetailRouteProp>();
  const { verse } = route.params;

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
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {engineState === 'error' && engineError && (
          <EngineErrorBanner error={engineError} onRetry={retryInit} />
        )}

        <VerseCard
          text={verse.text}
          currentId={currentId}
          highlightRange={highlightRange}
          playerProps={playerProps}
        />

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
    </View>
  );
};

// ── Styles ──
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundPrimary,
  },
  statusBar: {
    backgroundColor: COLORS.backgroundPrimary,
  },

  // ── Word Highlight (TTS karaoke) ──
  highlight: {
    backgroundColor: '#FFE082', // warm amber highlight
    color: '#3A2A00',           // dark brown text for contrast on amber
    fontWeight: 'bold',
    borderRadius: 3,
  },

  // ── Header ──
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    backgroundColor: COLORS.backgroundPrimary,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    padding: moderateScale(8),
    width: moderateScale(40),
    alignItems: 'center',
  },
  backIcon: {
    fontSize: moderateScale(28),
    color: COLORS.charcoal,
    fontWeight: '300',
  },
  headerTitle: {
    fontSize: moderateScale(13),
    fontWeight: '600',
    color: COLORS.textMedium,
    letterSpacing: 1.5,
    textAlign: 'center',
  },

  // ── ScrollView ──
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(10),
    paddingTop: verticalScale(20),
  },

  // ── Verse Card ──
  verseCard: {
    backgroundColor: COLORS.white,
    borderRadius: moderateScale(16),
    marginBottom: verticalScale(24),
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden', // to keep border radius clean
  },
  verseText: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: COLORS.charcoal,
    textAlign: 'center',
    lineHeight: verticalScale(34),
    paddingHorizontal: moderateScale(24),
    paddingTop: moderateScale(28),
    paddingBottom: moderateScale(20),
  },

  // ── Meaning Section ──
  meaningSection: {
    marginBottom: verticalScale(20),
    paddingHorizontal: scale(4),
  },
  meaningLabel: {
    fontSize: moderateScale(15),
    fontWeight: 'bold',
    color: COLORS.textDark,
  },
  meaningText: {
    fontSize: moderateScale(15),
    color: COLORS.textMedium,
    lineHeight: verticalScale(24),
    marginBottom: verticalScale(12),
  },

  // ── Purport Section ──
  purportSection: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: moderateScale(16),
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  purportTitle: {
    fontSize: moderateScale(16),
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginBottom: verticalScale(14),
    paddingHorizontal: moderateScale(24),
    paddingTop: moderateScale(24),
  },
  purportText: {
    fontSize: moderateScale(14),
    color: COLORS.textMedium,
    lineHeight: verticalScale(23),
    paddingHorizontal: moderateScale(24),
    paddingBottom: moderateScale(20),
  },

  // ── Player Bar Styles ──
  playerBarContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    backgroundColor: '#FAF8F5',
  },
  cardPlayerBar: {
    backgroundColor: '#F5F2E9', // slightly darker bottom section for cards
  },
  floatingPlayerBar: {
    backgroundColor: '#FAF8F5',
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    opacity: 0.5,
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

  // ── Engine Error Banner ──
  errorBanner: {
    backgroundColor: '#FFF3E0',
    borderWidth: 1,
    borderColor: '#FFB74D',
    borderRadius: moderateScale(12),
    padding: moderateScale(14),
    marginBottom: verticalScale(16),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  errorBannerText: {
    flex: 1,
    fontSize: moderateScale(12),
    color: '#E65100',
    lineHeight: moderateScale(18),
    marginRight: moderateScale(12),
  },
  retryButton: {
    backgroundColor: COLORS.olive,
    borderRadius: moderateScale(8),
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(6),
  },
  retryButtonText: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: COLORS.white,
  },
});

export default VerseDetailScreen;
