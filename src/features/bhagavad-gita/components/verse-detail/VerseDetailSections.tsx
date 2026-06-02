import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { scale, verticalScale, moderateScale } from '@src/utils/scalingUI';
import { HighlightRange } from '@src/hooks/useTts';
import StatusBarCover from '@src/components/layout/StatusBarCover';
import COLORS from './colors';
import TtsPlayerBar, { TtsPlayerBarProps } from './TtsPlayerBar';
import HighlightedText from './HighlightedText';

// ── Shared type for player props passed down from VerseDetailScreen ──
export type PlayerProps = Omit<TtsPlayerBarProps, 'id' | 'text' | 'style'>;

// ── Header ──
interface HeaderProps {
  chapterNumber: number;
  verseNumber: number;
  rate: number;
  onBack: () => void;
  onSpeedPress: () => void;
}

export const Header = ({
  chapterNumber,
  verseNumber,
  rate,
  onBack,
  onSpeedPress,
}: HeaderProps) => (
  <>
    <StatusBarCover style={styles.statusBar} />
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <Text style={styles.backIcon}>‹</Text>
      </TouchableOpacity>
      <Text style={styles.headerTitle}>
        CH. {chapterNumber} {'>'} VERSE {verseNumber}
      </Text>
      <TouchableOpacity onPress={onSpeedPress} style={styles.speedTrigger}>
        <Text style={styles.speedTriggerText}>{rate.toFixed(2)}x</Text>
      </TouchableOpacity>
    </View>
  </>
);

// ── Verse Detail Card ──
// Named "VerseDetailCard" to avoid conflict with the existing list-level VerseCard.
interface VerseDetailCardProps {
  text: string;
  currentId: string | null;
  highlightRange: HighlightRange | null;
  playerProps: PlayerProps;
}

export const VerseDetailCard = ({
  text,
  currentId,
  highlightRange,
  playerProps,
}: VerseDetailCardProps) => (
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

// ── Meaning Section ──
interface MeaningSectionProps {
  meaning: string;
  currentId: string | null;
  highlightRange: HighlightRange | null;
  playerProps: PlayerProps;
}

export const MeaningSection = ({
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

// ── Transliteration Section ──
interface TransliterationSectionProps {
  transliteration: string;
  currentId: string | null;
  highlightRange: HighlightRange | null;
}

export const TransliterationSection = ({
  transliteration,
  currentId,
  highlightRange,
}: TransliterationSectionProps) => (
  <View style={styles.meaningSection}>
    <Text style={styles.meaningText}>
      <Text style={styles.meaningLabel}>Transliteration: </Text>
    </Text>
    <HighlightedText
      id="transliteration"
      text={transliteration}
      currentId={currentId}
      highlightRange={highlightRange}
      style={styles.meaningText}
    />
  </View>
);

// ── Purport Section ──
interface PurportSectionProps {
  explanation: string;
  currentId: string | null;
  highlightRange: HighlightRange | null;
  playerProps: PlayerProps;
}

export const PurportSection = ({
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

// ── Engine Error Banner ──
interface EngineErrorBannerProps {
  error: string;
  onRetry: () => void;
}

export const EngineErrorBanner = ({
  error,
  onRetry,
}: EngineErrorBannerProps) => (
  <View style={styles.errorBanner}>
    <Text style={styles.errorBannerText}>⚠ {error}</Text>
    <TouchableOpacity onPress={onRetry} style={styles.retryButton}>
      <Text style={styles.retryButtonText}>Retry</Text>
    </TouchableOpacity>
  </View>
);

// ── Styles ──
const styles = StyleSheet.create({
  // Status bar
  statusBar: {
    backgroundColor: COLORS.backgroundPrimary,
  },

  // Header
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
  speedTrigger: {
    padding: moderateScale(8),
    width: moderateScale(50),
    alignItems: 'center',
    backgroundColor: COLORS.backgroundSecondary,
    borderRadius: moderateScale(8),
  },
  speedTriggerText: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: COLORS.olive,
  },

  // Verse card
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
    overflow: 'hidden',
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
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    opacity: 0.5,
  },
  cardPlayerBar: {
    backgroundColor: '#F5F2E9',
  },

  // Meaning section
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
  floatingPlayerBar: {
    backgroundColor: '#FAF8F5',
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  // Purport section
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

  // Error banner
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
