import React from 'react';
import { StyleSheet } from 'react-native';
import { HighlightRange } from '../../model/useTts';

import { BodyText } from '@src/shared/ui/typography';
import { theme } from '@src/shared/ui/theme';
// ── Types ──
interface HighlightedTextProps {
  id: string;
  text: string;
  currentId: string | null;
  highlightRange: HighlightRange | null;
  style?: any;
  highlightStyle?: any;
}

/**
 * Renders text with the currently spoken word highlighted in real time.
 * Only highlights when this section (id) is the active TTS section.
 */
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
    return (
      <BodyText size="md" colorVariant="onSurface" style={style}>
        {text}
      </BodyText>
    );
  }

  const { start, end } = highlightRange;
  // Guard against out-of-bounds indices (can happen on resume edge cases).
  const safeStart = Math.max(0, Math.min(start, text.length));
  const safeEnd = Math.max(safeStart, Math.min(end, text.length));

  const before = text.substring(0, safeStart);
  const word = text.substring(safeStart, safeEnd);
  const after = text.substring(safeEnd);

  return (
    <BodyText size="md" colorVariant="onSurface" style={style}>
      {before}
      <BodyText
        size="md"
        colorVariant="onSurface"
        style={[style, styles.highlight, highlightStyle]}
      >
        {word}
      </BodyText>
      <BodyText
        size="md"
        colorVariant="onSurface"
        style={[style, styles.unread]}
      >
        {after}
      </BodyText>
    </BodyText>
  );
};

// ── Styles ──
const styles = StyleSheet.create({
  highlight: {
    backgroundColor: '#FFE082', // warm amber highlight
    color: '#3A2A00', // dark brown text for contrast on amber
    borderWidth: 1,
    borderColor: theme.colors.onSurface,
  },
  unread: {
    color: theme.colors.onSurface + '4D',
  },
});

export default HighlightedText;
