import { filterVocabularySections } from '../lib/vocabularySections';
import type { VocabularyChapter } from '../api';

const word = (w: string, kind = 'extracted', definition: string | null = null) => ({
  word: w,
  definition,
  kind,
});

const chapters: VocabularyChapter[] = [
  {
    chapterNumber: 1,
    title: 'Hej',
    words: [word('sade', 'ai', 'said'), word('hej')],
    extraWords: [word('tack', 'extracted', 'thank you')],
  },
  {
    chapterNumber: 2,
    title: 'Hunden',
    words: [],
    extraWords: [word('hund', 'extracted', 'dog')],
  },
];

describe('filterVocabularySections', () => {
  it('returns all sections with both word lists when the query is empty', () => {
    const sections = filterVocabularySections(chapters, '');
    expect(sections).toHaveLength(2);
    expect(sections[0].words.map((w) => w.word)).toEqual(['sade', 'hej']);
    expect(sections[0].extraWords.map((w) => w.word)).toEqual(['tack']);
  });

  it('searches story words and extra words, and matches definitions', () => {
    expect(filterVocabularySections(chapters, 'tack')[0].extraWords.map((w) => w.word)).toEqual(['tack']);
    expect(filterVocabularySections(chapters, 'thank')[0].extraWords.map((w) => w.word)).toEqual(['tack']);
    expect(filterVocabularySections(chapters, 'sade')[0].words.map((w) => w.word)).toEqual(['sade']);
  });

  it('drops sections where neither list matches', () => {
    const sections = filterVocabularySections(chapters, 'hund');
    expect(sections).toHaveLength(1);
    expect(sections[0].chapter.chapterNumber).toBe(2);
    expect(sections[0].extraWords.map((w) => w.word)).toEqual(['hund']);
    expect(sections[0].words).toEqual([]);
  });

  it('returns nothing when nothing matches', () => {
    expect(filterVocabularySections(chapters, 'zzz')).toEqual([]);
  });
});
