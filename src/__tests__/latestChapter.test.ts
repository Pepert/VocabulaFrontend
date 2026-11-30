import { latestChapter } from '../lib/latestChapter';
import type { StoryChapter } from '../api';

const chapter = (n: number): StoryChapter => ({
  chapterNumber: n,
  storyTitle: 'Min berättelse',
  content: '…',
  newWords: [],
  createdAt: `2026-11-${String(n).padStart(2, '0')}T10:00:00Z`,
});

describe('latestChapter', () => {
  it('returns null when there are no chapters', () => {
    expect(latestChapter([])).toBeNull();
  });

  it('returns the only chapter of a single-chapter story', () => {
    expect(latestChapter([chapter(1)])?.chapterNumber).toBe(1);
  });

  it('returns the highest chapter number, not the last in the array', () => {
    expect(latestChapter([chapter(3), chapter(1), chapter(2)])?.chapterNumber).toBe(3);
  });
});
