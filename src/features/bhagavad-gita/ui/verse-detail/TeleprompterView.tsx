import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { verticalScale, moderateScale, scale } from '@src/shared/lib/ui-scaling';
import { HighlightRange } from '../../model/useTts';

import { BodyText } from '@src/shared/ui/typography';
import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';
// ── Types ──
interface TeleprompterViewProps {
  text: string;
  currentId: string | null;
  activeId: string; // The id this teleprompter is responsible for (e.g. 'meaning', 'purport')
  highlightRange: HighlightRange | null;
}

/** Sentence boundary with character offsets into the original text. */
interface Sentence {
  text: string;
  start: number; // inclusive offset in original text
  end: number;   // exclusive offset in original text
}

/**
 * Splits text into sentences using common delimiters:
 *  - Devanagari danda (।) and double-danda (॥)
 *  - Period (.)
 *  - Newline (\n)
 *
 * Each sentence carries its absolute start/end offsets so we can
 * map TTS highlight ranges back to the correct sentence.
 */
const splitIntoSentences = (text: string): Sentence[] => {
  // Split on danda, double-danda, period, or newlines — keep delimiter attached.
  const regex = /[^।॥.\n]+[।॥.\n]?/g;
  const sentences: Sentence[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    const rawMatch = match[0];
    const trimmed = rawMatch.trim();
    if (trimmed.length === 0) continue;
    
    // Find how many leading whitespace characters were removed by trim()
    // so we can accurately map the TTS highlight indices.
    const leadingOffset = rawMatch.indexOf(trimmed);
    const start = match.index + leadingOffset;
    const end = start + trimmed.length;

    sentences.push({
      text: trimmed,
      start,
      end});
  }

  // Fallback: if regex produced nothing, treat entire text as one sentence.
  if (sentences.length === 0 && text.trim().length > 0) {
    const trimmed = text.trim();
    const leadingOffset = text.indexOf(trimmed);
    sentences.push({ 
      text: trimmed, 
      start: leadingOffset, 
      end: leadingOffset + trimmed.length 
    });
  }

  return sentences;
};

/**
 * Determine which sentence index the current highlight falls into.
 * Returns -1 if no highlight or not active.
 */
const getActiveSentenceIndex = (
  sentences: Sentence[],
  highlightRange: HighlightRange | null,
): number => {
  if (!highlightRange) return -1;

  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    if (highlightRange.start >= s.start && highlightRange.start < s.end) {
      return i;
    }
  }
  return -1;
};

/**
 * Renders a single sentence with optional word-by-word TTS highlight.
 */
const HighlightedSentence = ({
  sentence,
  highlightRange,
  isActive,
  textStyle}: {
  sentence: Sentence;
  highlightRange: HighlightRange | null;
  isActive: boolean;
  textStyle: any;
}) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  // If this sentence is not the active one or no highlight, render plain.
  if (!isActive || !highlightRange) {
    return <BodyText size="md" colorVariant="onSurface" style={textStyle}>{sentence.text}</BodyText>;
  }

  // Map absolute highlight range to local offsets within this sentence's text.
  const localStart = Math.max(0, highlightRange.start - sentence.start);
  const localEnd = Math.max(localStart, highlightRange.end - sentence.start);

  // Clamp to sentence bounds.
  const clampedStart = Math.min(localStart, sentence.text.length);
  const clampedEnd = Math.min(localEnd, sentence.text.length);

  const before = sentence.text.substring(0, clampedStart);
  const word = sentence.text.substring(clampedStart, clampedEnd);
  const after = sentence.text.substring(clampedEnd);

  return (
    <BodyText size="md" colorVariant="onSurface" style={textStyle}>
      {before}
      <BodyText size="md" colorVariant="onSurface" style={[textStyle, styles.highlightWord]}>{word}</BodyText>
      <BodyText size="md" colorVariant="onSurface" style={[textStyle, styles.unreadText]}>{after}</BodyText>
    </BodyText>
  );
};

/**
 * TeleprompterView
 *
 * Shows text in a karaoke/teleprompter style:
 *  - Previous sentence (faded, smaller)
 *  - Current sentence (prominent, highlighted word-by-word)
 *  - Next sentence (faded, smaller)
 *
 * Automatically determines which sentence is "current" based on
 * the TTS highlight range position.
 */
const TeleprompterView = ({
  text,
  currentId,
  activeId,
  highlightRange}: TeleprompterViewProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  const sentences = useMemo(() => splitIntoSentences(text), [text]);

  const isActive = currentId === activeId;
  const activeIndex = isActive
    ? getActiveSentenceIndex(sentences, highlightRange)
    : -1;

  // When not reading yet, show the first sentence as current.
  const displayIndex = activeIndex >= 0 ? activeIndex : 0;

  const prevSentence = displayIndex > 0 ? sentences[displayIndex - 1] : null;
  const currentSentence = sentences[displayIndex] ?? null;
  const nextSentence =
    displayIndex < sentences.length - 1 ? sentences[displayIndex + 1] : null;

  // Progress indicator: "2 / 10"
  const progressText = `${displayIndex + 1} / ${sentences.length}`;

  return (
    <View style={styles.container}>
      {/* Progress */}
      <BodyText size="md" colorVariant="onSurface" style={styles.progressText}>{progressText}</BodyText>

      {/* Previous sentence */}
      <View style={styles.sentenceRow}>
        {prevSentence ? (
          <BodyText size="md" colorVariant="onSurface" style={styles.prevSentenceText}>{prevSentence.text}</BodyText>
        ) : (
          <BodyText size="md" colorVariant="onSurface" style={styles.placeholderText}>{' '}</BodyText>
        )}
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Current sentence */}
      <View style={styles.currentSentenceRow}>
        {currentSentence ? (
          <HighlightedSentence
            sentence={currentSentence}
            highlightRange={isActive ? highlightRange : null}
            isActive={isActive && activeIndex >= 0}
            textStyle={styles.currentSentenceText}
          />
        ) : (
          <BodyText size="md" colorVariant="onSurface" style={styles.currentSentenceText}>{' '}</BodyText>
        )}
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Next sentence */}
      <View style={styles.sentenceRow}>
        {nextSentence ? (
          <BodyText size="md" colorVariant="onSurface" style={styles.nextSentenceText}>{nextSentence.text}</BodyText>
        ) : (
          <BodyText size="md" colorVariant="onSurface" style={styles.placeholderText}>{' '}</BodyText>
        )}
      </View>
    </View>
  );
};

// ── Styles ──
const getStyles = (theme: AppTheme) => StyleSheet.create({
  container: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(16)},
  progressText: {
    fontSize: moderateScale(11),
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: verticalScale(12),
    letterSpacing: 1},
  sentenceRow: {
    minHeight: verticalScale(48),
    justifyContent: 'center',
    paddingVertical: verticalScale(8)},
  currentSentenceRow: {
    minHeight: verticalScale(72),
    justifyContent: 'center',
    paddingVertical: verticalScale(12)},
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.colors.outline,
    opacity: 0.4,
    marginHorizontal: scale(20)},
  prevSentenceText: {
    fontSize: moderateScale(14),
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: verticalScale(22),
    opacity: 0.5},
  currentSentenceText: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: theme.colors.onSurface,
    textAlign: 'center',
    lineHeight: verticalScale(30)},
  nextSentenceText: {
    fontSize: moderateScale(14),
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: verticalScale(22),
    opacity: 0.5},
  placeholderText: {
    fontSize: moderateScale(14),
    color: 'transparent'},
  highlightWord: {
    backgroundColor: '#FFE082',
    color: '#3A2A00',
    borderRadius: 3},
  unreadText: {
    color: '#3A2A004D'}});

export default TeleprompterView;
