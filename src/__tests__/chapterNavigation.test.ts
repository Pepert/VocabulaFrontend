import { getAdjacentChapters } from '../lib/chapterNavigation';
import type { StoryChapter } from '../api';

function chapter(chapterNumber: number): StoryChapter {
  return { chapterNumber } as StoryChapter;
}

describe('getAdjacentChapters', () => {
  it('returns both neighbours for a middle chapter', () => {
    const chapters = [chapter(1), chapter(2), chapter(3)];
    expect(getAdjacentChapters(chapters, 2)).toEqual({ previous: 1, next: 3 });
  });

  it('omits previous on the first chapter and next on the last', () => {
    const chapters = [chapter(1), chapter(2), chapter(3)];
    expect(getAdjacentChapters(chapters, 1)).toEqual({ previous: undefined, next: 2 });
    expect(getAdjacentChapters(chapters, 3)).toEqual({ previous: 2, next: undefined });
  });

  it('sorts chapters regardless of input order', () => {
    const chapters = [chapter(3), chapter(1), chapter(2)];
    expect(getAdjacentChapters(chapters, 2)).toEqual({ previous: 1, next: 3 });
  });

  it('returns no neighbours for a single chapter or an unknown number', () => {
    expect(getAdjacentChapters([chapter(1)], 1)).toEqual({ previous: undefined, next: undefined });
    expect(getAdjacentChapters([chapter(1), chapter(2)], 9)).toEqual({ previous: undefined, next: undefined });
  });
});
