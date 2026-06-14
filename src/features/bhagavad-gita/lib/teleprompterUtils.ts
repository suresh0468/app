import { HighlightRange } from '../model/useTts';

/** Sentence boundary with character offsets into the original text. */
export interface Sentence {
  text: string;
  start: number; // inclusive offset in original text
  end: number; // exclusive offset in original text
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
export const splitIntoSentences = (text: string): Sentence[] => {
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
      end,
    });
  }

  // Fallback: if regex produced nothing, treat entire text as one sentence.
  if (sentences.length === 0 && text.trim().length > 0) {
    const trimmed = text.trim();
    const leadingOffset = text.indexOf(trimmed);
    sentences.push({
      text: trimmed,
      start: leadingOffset,
      end: leadingOffset + trimmed.length,
    });
  }

  return sentences;
};

/**
 * Determine which sentence index the current highlight falls into.
 * Returns -1 if no highlight or not active.
 */
export const getActiveSentenceIndex = (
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
