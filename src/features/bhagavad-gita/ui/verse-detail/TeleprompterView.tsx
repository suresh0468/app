import React, { useMemo } from 'react';
import { View, StyleSheet, TextStyle, StyleProp } from 'react-native';
import {
  verticalScale,
  moderateScale,
  scale,
} from '@src/shared/lib/ui-scaling';
import { HighlightRange } from '../../model/useTts';

import { BodyText } from '@src/shared/ui/typography';
import { useTheme } from '@src/shared/lib/theme';
import { AppTheme } from '@src/shared/ui/theme';

import {
  Sentence,
  splitIntoSentences,
  getActiveSentenceIndex,
} from '../../lib';

// ── Types ──
interface TeleprompterViewProps {
  /** The full text block to be displayed and spoken */
  text: string;
  /** The currently playing TTS item ID */
  currentId: string | null;
  /** The ID that this specific teleprompter view corresponds to (e.g., 'meaning' or 'purport') */
  activeId: string;
  /** The absolute character range currently being spoken by the TTS engine */
  highlightRange: HighlightRange | null;
}

interface HighlightedSentenceProps {
  sentence: Sentence;
  highlightRange: HighlightRange | null;
  isActiveSentence: boolean;
  baseTextStyle: StyleProp<TextStyle>;
}

/**
 * Renders a single sentence and handles word-by-word highlighting during playback.
 * It splits the sentence into three parts: already read text, currently spoken word (highlighted), and unread text.
 */
const HighlightedSentence = ({
  sentence,
  highlightRange,
  isActiveSentence,
  baseTextStyle,
}: HighlightedSentenceProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  // If this sentence is not currently being spoken, just render it as plain text.
  if (!isActiveSentence || !highlightRange) {
    return (
      <BodyText size="md" colorVariant="onSurface" style={baseTextStyle}>
        {sentence.text}
      </BodyText>
    );
  }

  // The TTS highlight range is absolute (relative to the entire text block).
  // We need to convert it to local indices relative to this specific sentence string.
  const localHighlightStart = Math.max(
    0,
    highlightRange.start - sentence.start,
  );
  const localHighlightEnd = Math.max(
    localHighlightStart,
    highlightRange.end - sentence.start,
  );

  // Clamp the local indices so they don't exceed the bounds of this sentence.
  const clampedStart = Math.min(localHighlightStart, sentence.text.length);
  const clampedEnd = Math.min(localHighlightEnd, sentence.text.length);

  // Split the sentence into three segments based on the current word highlight.
  const textAlreadyRead = sentence.text.substring(0, clampedStart);
  const currentlySpokenWord = sentence.text.substring(clampedStart, clampedEnd);
  const unreadText = sentence.text.substring(clampedEnd);

  return (
    <BodyText size="md" colorVariant="onSurface" style={baseTextStyle}>
      {textAlreadyRead}
      <BodyText
        size="md"
        colorVariant="onSurface"
        style={[baseTextStyle, styles.activeWordHighlight]}
      >
        {currentlySpokenWord}
      </BodyText>
      <BodyText
        size="md"
        colorVariant="onSurface"
        style={[baseTextStyle, styles.dimmedUnreadText]}
      >
        {unreadText}
      </BodyText>
    </BodyText>
  );
};

/**
 * TeleprompterView
 *
 * Displays a block of text in a "karaoke" style format:
 * - Shows the previously spoken sentence (faded and smaller)
 * - Shows the currently spoken sentence (prominent and large, with word highlighting)
 * - Shows the upcoming sentence (faded and smaller)
 *
 * As the TTS engine reads the text, it automatically scrolls/updates the sentences.
 */
const TeleprompterView = ({
  text,
  currentId,
  activeId,
  highlightRange,
}: TeleprompterViewProps) => {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  // Memoize the parsed sentences so we don't recalculate on every React render.
  const parsedSentences = useMemo(() => splitIntoSentences(text), [text]);

  const isThisTabCurrentlyPlaying = currentId === activeId;

  // Determine which sentence index is currently being spoken based on the TTS highlight range.
  const activeSentenceIndex = isThisTabCurrentlyPlaying
    ? getActiveSentenceIndex(parsedSentences, highlightRange)
    : -1;

  // If playback hasn't started or is stopped, default to showing the very first sentence as the "current" one.
  const displayIndex = activeSentenceIndex >= 0 ? activeSentenceIndex : 0;

  const previousSentence =
    displayIndex > 0 ? parsedSentences[displayIndex - 1] : null;
  const currentSentence = parsedSentences[displayIndex] ?? null;
  const upcomingSentence =
    displayIndex < parsedSentences.length - 1
      ? parsedSentences[displayIndex + 1]
      : null;

  return (
    <View style={styles.teleprompterContainer}>
      {/* ── 1. Previously Spoken Sentence ── */}
      <View style={styles.inactiveSentenceWrapper}>
        <BodyText
          size="md"
          colorVariant="onSurface"
          style={styles.pastSentenceTypography}
        >
          {previousSentence?.text || ' '}
        </BodyText>
      </View>

      {/* ── 2. Currently Spoken Sentence (Active) ── */}
      <View style={styles.activeSentenceWrapper}>
        {currentSentence ? (
          <HighlightedSentence
            sentence={currentSentence}
            highlightRange={isThisTabCurrentlyPlaying ? highlightRange : null}
            isActiveSentence={
              isThisTabCurrentlyPlaying && activeSentenceIndex >= 0
            }
            baseTextStyle={styles.activeSentenceTypography}
          />
        ) : (
          <BodyText
            size="md"
            colorVariant="onSurface"
            style={styles.activeSentenceTypography}
          >
            {' '}
          </BodyText>
        )}
      </View>

      {/* ── 3. Upcoming Sentence ── */}
      <View style={styles.inactiveSentenceWrapper}>
        <BodyText
          size="md"
          colorVariant="onSurface"
          style={styles.futureSentenceTypography}
        >
          {upcomingSentence?.text || ' '}
        </BodyText>
      </View>
    </View>
  );
};

// ── Styles ──
const getStyles = (theme: AppTheme) =>
  StyleSheet.create({
    teleprompterContainer: {
      paddingHorizontal: scale(16),
      gap: verticalScale(15), // <--- Increases space between the 3 rows
      justifyContent: 'space-evenly',
      flex: 1,
    },

    // Layout wrappers for the rows
    inactiveSentenceWrapper: {
      justifyContent: 'center',
    },
    activeSentenceWrapper: {
      justifyContent: 'center',
    },

    // Typography for the three states of sentences
    pastSentenceTypography: {
      fontSize: moderateScale(12), // ~60% of the active sentence size
      color: theme.colors.onSurface,
      textAlign: 'center',
      lineHeight: verticalScale(18),
      opacity: 0.7, // Moderate fade for the past sentence
    },
    activeSentenceTypography: {
      fontSize: moderateScale(24),
      fontWeight: '600',
      color: theme.colors.onSurface,
      textAlign: 'center',
      lineHeight: verticalScale(34),
    },
    futureSentenceTypography: {
      fontSize: moderateScale(15.4),
      textAlign: 'center',
      lineHeight: verticalScale(24.2),
      opacity: 0.5,
      color: '#fff0',
      textShadowColor: theme.colors.onSurfaceVariant,
      textShadowOffset: { width: 4, height: 0 },
      textShadowRadius: 14,
    },

    // Word-by-word highlight styles inside the active sentence
    activeWordHighlight: {
      backgroundColor: theme.colors.primary,
      color: theme.colors.onPrimary,
      borderRadius: 3,
    },
    dimmedUnreadText: {
      color: theme.colors.onSurface + '4D', // Adds hex transparency (~30% opacity) to the base text color
    },
  });

export default TeleprompterView;
