import type { VocabularyChapter, VocabularyWordEntry } from '../api';

export type VocabularySection = {
  chapter: VocabularyChapter;
  words: VocabularyWordEntry[];
  extraWords: VocabularyWordEntry[];
};

const matches = (word: VocabularyWordEntry, needle: string): boolean =>
  word.word.toLowerCase().includes(needle) || (word.definition ?? '').toLowerCase().includes(needle);

/**
 * Splits the review page's chapters into sections, applying the search
 * query to both the story words and the foldable extra words. Sections
 * left with no matching word at all are dropped.
 */
export function filterVocabularySections(
  chapters: VocabularyChapter[],
  query: string
): VocabularySection[] {
  const needle = query.trim().toLowerCase();
  return chapters
    .map((chapter) => ({
      chapter,
      words: needle ? chapter.words.filter((w) => matches(w, needle)) : chapter.words,
      extraWords: needle ? chapter.extraWords.filter((w) => matches(w, needle)) : chapter.extraWords,
    }))
    .filter((section) => section.words.length + section.extraWords.length > 0);
}
