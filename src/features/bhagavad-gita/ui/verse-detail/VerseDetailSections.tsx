import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { scale, verticalScale, moderateScale } from '@src/shared/lib/ui-scaling';
import { HighlightRange } from '../../model/useTts';
import { StatusBarCover } from '@src/shared/ui/layout';
import TtsPlayerBar, { TtsPlayerBarProps } from './TtsPlayerBar';
import HighlightedText from './HighlightedText';
import Icon from 'react-native-vector-icons/Ionicons';

import { TitleText, BodyText, LabelText } from '@src/shared/ui/typography';
import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';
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
  onSpeedPress}: HeaderProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  return (<>
    <StatusBarCover style={styles.statusBar} />
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <Icon name="arrow-back" size={moderateScale(24)} color={theme.colors.onSurface} />
      </TouchableOpacity>
      <TitleText size="md" colorVariant="primary" style={styles.headerTitle}>
        CH. {chapterNumber} {'>'} VERSE {verseNumber}
      </TitleText>
      <TouchableOpacity onPress={onSpeedPress} style={styles.speedTrigger}>
        <BodyText size="md" colorVariant="onSurface" style={styles.speedTriggerText}>{rate.toFixed(2)}x</BodyText>
      </TouchableOpacity>
    </View>
  </>
  );
};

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
  playerProps}: VerseDetailCardProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  return (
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
};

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
  playerProps}: MeaningSectionProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  return (
  <View style={styles.meaningSection}>
    <BodyText size="md" colorVariant="onSurface" style={styles.meaningText}>
      <LabelText size="md" colorVariant="secondary" style={styles.meaningLabel}>Meaning: </LabelText>
    </BodyText>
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
};

// ── Transliteration Section ──
interface TransliterationSectionProps {
  transliteration: string;
  currentId: string | null;
  highlightRange: HighlightRange | null;
}

export const TransliterationSection = ({
  transliteration,
  currentId,
  highlightRange}: TransliterationSectionProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  return (
  <View style={styles.meaningSection}>
    <BodyText size="md" colorVariant="onSurface" style={styles.meaningText}>
      <LabelText size="md" colorVariant="secondary" style={styles.meaningLabel}>Transliteration: </LabelText>
    </BodyText>
    <HighlightedText
      id="transliteration"
      text={transliteration}
      currentId={currentId}
      highlightRange={highlightRange}
      style={styles.meaningText}
    />
  </View>
  );
};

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
  playerProps}: PurportSectionProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  return (
  <View style={styles.purportSection}>
    <TitleText size="md" colorVariant="primary" style={styles.purportTitle}>In-Depth Meaning (Purport)</TitleText>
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
};

// ── Engine Error Banner ──
interface EngineErrorBannerProps {
  error: string;
  onRetry: () => void;
}

export const EngineErrorBanner = ({
  error,
  onRetry}: EngineErrorBannerProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  return (
  <View style={styles.errorBanner}>
    <BodyText size="md" colorVariant="primary" style={styles.errorBannerText}>⚠ {error}</BodyText>
    <TouchableOpacity onPress={onRetry} style={styles.retryButton}>
      <BodyText size="md" colorVariant="primary" style={styles.retryButtonText}>Retry</BodyText>
    </TouchableOpacity>
  </View>
  );
};

// ── Styles ──
const getStyles = (theme: AppTheme) => StyleSheet.create({
  // Status bar
  statusBar: {
    backgroundColor: theme.colors.surface},

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    backgroundColor: theme.colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.outline},
  backButton: {
    padding: moderateScale(8),
    width: moderateScale(40),
    alignItems: 'center'},
  backIcon: {
    fontSize: moderateScale(28),
    color: theme.colors.onSurface,
    fontWeight: '300'},
  headerTitle: {
    fontSize: moderateScale(13),
    fontWeight: '600',
    color: theme.colors.onSurfaceVariant,
    letterSpacing: 1.5,
    textAlign: 'center'},
  speedTrigger: {
    padding: moderateScale(8),
    width: moderateScale(50),
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceContainer.medium,
    borderRadius: moderateScale(8)},
  speedTriggerText: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: theme.colors.secondary},

  // Verse card
  verseCard: {
    backgroundColor: theme.colors.surfaceContainer.medium,
    borderRadius: moderateScale(16),
    marginBottom: verticalScale(24),
    borderWidth: 1,
    borderColor: theme.colors.outline,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden'},
  verseText: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: theme.colors.onSurface,
    textAlign: 'center',
    lineHeight: verticalScale(34),
    paddingHorizontal: moderateScale(24),
    paddingTop: moderateScale(28),
    paddingBottom: moderateScale(20)},
  cardDivider: {
    height: 1,
    backgroundColor: theme.colors.outline,
    opacity: 0.5},
  cardPlayerBar: {
    backgroundColor: '#F5F2E9'},

  // Meaning section
  meaningSection: {
    marginBottom: verticalScale(20),
    paddingHorizontal: scale(4)},
  meaningLabel: {
    fontSize: moderateScale(15),
    fontWeight: 'bold',
    color: theme.colors.onSurface},
  meaningText: {
    fontSize: moderateScale(15),
    color: theme.colors.onSurfaceVariant,
    lineHeight: verticalScale(24),
    marginBottom: verticalScale(12)},
  floatingPlayerBar: {
    backgroundColor: theme.colors.surfaceContainer.medium,
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: theme.colors.outline},

  // Purport section
  purportSection: {
    backgroundColor: theme.colors.surfaceContainer.medium,
    borderRadius: moderateScale(16),
    borderWidth: 1,
    borderColor: theme.colors.outline,
    overflow: 'hidden'},
  purportTitle: {
    fontSize: moderateScale(16),
    fontWeight: 'bold',
    color: theme.colors.onSurface,
    marginBottom: verticalScale(14),
    paddingHorizontal: moderateScale(24),
    paddingTop: moderateScale(24)},
  purportText: {
    fontSize: moderateScale(14),
    color: theme.colors.onSurfaceVariant,
    lineHeight: verticalScale(23),
    paddingHorizontal: moderateScale(24),
    paddingBottom: moderateScale(20)},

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
    justifyContent: 'space-between'},
  errorBannerText: {
    flex: 1,
    fontSize: moderateScale(12),
    color: '#E65100',
    lineHeight: moderateScale(18),
    marginRight: moderateScale(12)},
  retryButton: {
    backgroundColor: theme.colors.secondary,
    borderRadius: moderateScale(8),
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(6)},
  retryButtonText: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: theme.colors.onSurface}});
