import type { StoryChapter } from '../api';

/**
 * The most recent chapter of a story (highest chapter number), or null
 * when the story has no chapters yet. The API returns chapters in
 * creation order; comparing numbers keeps this correct regardless.
 */
export function latestChapter(chapters: StoryChapter[]): StoryChapter | null {
  if (chapters.length === 0) {
    return null;
  }
  return chapters.reduce((latest, chapter) =>
    chapter.chapterNumber > latest.chapterNumber ? chapter : latest
  );
}
