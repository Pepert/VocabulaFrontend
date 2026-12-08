import type { ComicStrip } from '../api';

/**
 * Parses the serialized comic stored on a chapter. Returns null when the
 * chapter is a plain story or the payload is malformed, so callers can
 * fall back to the text view.
 */
export function parseComic(raw: string | null | undefined): ComicStrip | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as ComicStrip;
    return parsed && Array.isArray(parsed.panels) ? parsed : null;
  } catch {
    return null;
  }
}
