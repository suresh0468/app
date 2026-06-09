// Public API for the bhagavad-gita feature slice
// External layers (app, other features) MUST import only from here — never from internal paths.

// ── UI Components ──
export { default as ChapterCard } from './ui/ChapterCard';
export { default as VerseCard } from './ui/VerseCard';
export {
  TtsPlayerBar,
  HighlightedText,
  SpeedControlModal,
  TeleprompterView,
  TabSelector,
  BottomControlBar,
  Header,
  VerseDetailCard,
  MeaningSection,
  TransliterationSection,
  PurportSection,
  EngineErrorBanner,
  COLORS,
} from './ui/verse-detail';
export type { TabKey, PlayerProps } from './ui/verse-detail';

// ── API & Model ──
export { useListChaptersQuery } from './api/chaptersApi';
export { useListVersesByChapterQuery } from './api/versesApi';
export { default as useTts } from './model/useTts';

// ── Types (consumed by app/navigation for route params) ──
export type { Chapter, Verse } from './model/types';
