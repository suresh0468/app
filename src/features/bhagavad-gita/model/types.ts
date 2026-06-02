export interface Verse {
  id: string | number;
  chapterNumber: number;
  verseNumber: number;
  text: string;
  transliteration?: string;
  meaning: string;
  explanation: string;
}

export interface Chapter {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image?: any;
  versesCount?: number;
}

export interface ChapterDTO {
  ID: number;
  Title: string;
  Subtitle: string;
  Description: string;
}

export interface VerseDTO {
  id: number;
  chapter_id: number;
  sloka: string;
  transliteration: string;
  purport?: string;
  explanation?: string;
}
