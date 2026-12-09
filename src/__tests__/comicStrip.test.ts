import { parseComic } from '../lib/comicStrip';

const valid = JSON.stringify({
  title: 'Hej',
  panels: [
    { scene: '🏠 Köket', lines: [{ speaker: 'Sara', text: 'Hej!' }] },
    { scene: '☕ Caféet', lines: [{ speaker: 'Jenny', text: 'Hej då!' }] },
  ],
});

describe('parseComic', () => {
  it('parses a valid comic payload', () => {
    const comic = parseComic(valid);
    expect(comic).not.toBeNull();
    expect(comic!.panels).toHaveLength(2);
    expect(comic!.panels[0].lines[0].speaker).toBe('Sara');
  });

  it('returns null for story chapters (no comic payload)', () => {
    expect(parseComic(null)).toBeNull();
    expect(parseComic(undefined)).toBeNull();
    expect(parseComic('')).toBeNull();
  });

  it('returns null for malformed JSON or wrong shape', () => {
    expect(parseComic('not json')).toBeNull();
    expect(parseComic('{"title":"x"}')).toBeNull();
  });
});
