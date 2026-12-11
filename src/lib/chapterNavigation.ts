import type { StoryChapter } from '../api';

export type AdjacentChapters = {
  previous?: number;
  next?: number;
};

/**
 * Returns the chapter numbers adjacent to the current one in reading order.
 * Chapters may arrive in any order; missing neighbours are simply absent.
 */
export function getAdjacentChapters(
  chapters: StoryChapter[],
  currentNumber: number
): AdjacentChapters {
  const numbers = chapters.map((c) => c.chapterNumber).sort((a, b) => a - b);
  const index = numbers.indexOf(currentNumber);
  return {
    previous: index > 0 ? numbers[index - 1] : undefined,
    next: index >= 0 && index < numbers.length - 1 ? numbers[index + 1] : undefined,
  };
}
