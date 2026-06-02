import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { HighlightRange } from '../../model/useTts';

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
      <Text style={[style, styles.unread]}>{after}</Text>
    </Text>
  );
};

// ── Styles ──
const styles = StyleSheet.create({
  highlight: {
    backgroundColor: '#FFE082', // warm amber highlight
    color: '#3A2A00', // dark brown text for contrast on amber
    borderRadius: 3,
  },
  unread: {
    color: '#3A2A004D',
  },
});

export default HighlightedText;
