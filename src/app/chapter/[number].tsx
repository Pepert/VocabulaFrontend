import { Fragment, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import {
  fetchComicImage,
  getChapters,
  triggerComicImage,
  ApiError,
  type NewWordDefinition,
  type StoryChapter,
} from '../../api';
import { splitChapterByNewWords } from '../../lib/chapterSegments';
import { parseComic } from '../../lib/comicStrip';
import { hasSeenWordColorsIntro, markWordColorsIntroSeen } from '../../lib/wordColorsIntro';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, fontFamily, radius, spacing, typography } from '../../theme';

/** Reading page for a single chapter, routed as /chapter/[number]. */
export default function ChapterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { number } = useLocalSearchParams<{ number: string }>();
  const chapterNumber = Number(number);
  // undefined = still loading, null = chapter not found.
  const [chapter, setChapter] = useState<StoryChapter | null | undefined>(undefined);
  const [selectedWord, setSelectedWord] = useState<NewWordDefinition | null>(null);
  // First visit ever: explain the colored words before reading.
  const [showIntro, setShowIntro] = useState(false);
  // Comic chapters: the strip is drawn server-side as panel images.
  const [comicPanels, setComicPanels] = useState<string[] | null>(null);
  // Real width/height ratio per panel, so nothing is cropped by a forced square.
  const [panelRatios, setPanelRatios] = useState<number[]>([]);
  const [comicStatus, setComicStatus] = useState<string | null>(null);
  const comicTriggeredRef = useRef(false);

  useEffect(() => {
    getChapters()
      .then((response) => setChapter(
        response.chapters.find((c) => c.chapterNumber === chapterNumber) ?? null
      ))
      .catch(async (e: unknown) => {
        if (e instanceof ApiError && e.status === 401) {
          router.replace('/');
          return;
        }
        setChapter(null);
      });
  }, [chapterNumber, router]);

  useEffect(() => {
    if (chapter === undefined || chapter === null) {
      return;
    }
    hasSeenWordColorsIntro()
      .then((seen) => {
        if (!seen) {
          setShowIntro(true);
        }
      })
      .catch(() => undefined);
  }, [chapter]);

  const closeIntro = () => {
    setShowIntro(false);
    void markWordColorsIntroSeen().catch(() => undefined);
  };

  // Comic chapter: fetch the drawn panels, triggering the background
  // rendering once and polling until it is ready (or failed).
  useEffect(() => {
    if (chapter === undefined || chapter === null || !chapter.comic) {
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const poll = async () => {
      try {
        const result = await fetchComicImage(chapter.chapterNumber);
        if (cancelled) {
          return;
        }
        if (result.status === 200 && result.panels) {
          setComicPanels(result.panels);
          setComicStatus('ready');
          // Panels are not guaranteed square: measure each one so the
          // layout never crops the drawing left/right.
          void Promise.all(
            result.panels.map(
              (uri) =>
                new Promise<number>((resolve) => {
                  Image.getSize(uri, (w, h) => resolve(h > 0 ? w / h : 1), () => resolve(1));
                })
            )
          ).then((ratios) => {
            if (!cancelled) {
              setPanelRatios(ratios);
            }
          });
          return;
        }
        if (result.status === 202) {
          if (result.state === 'failed') {
            setComicStatus('failed');
            return; // stop polling; reopening the page retries
          }
          if (!comicTriggeredRef.current) {
            comicTriggeredRef.current = true;
            setComicStatus('pending');
            void triggerComicImage(chapter.chapterNumber).catch(() => undefined);
          }
          timer = setTimeout(poll, 3000);
        }
      } catch {
        if (!cancelled) {
          timer = setTimeout(poll, 5000);
        }
      }
    };

    void poll();
    return () => {
      cancelled = true;
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [chapter]);

  if (chapter === undefined) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.green} />
      </View>
    );
  }

  if (chapter === null) {
    return (
      <View style={styles.centered}>
        <Text style={styles.muted}>{t('chapter.notFound', { number })}</Text>
      </View>
    );
  }

  const segments = splitChapterByNewWords(chapter.content, chapter.newWords);
  const isComic = chapter.comic != null;
  // Until the first poll answers, fall back to the status from the chapters list.
  const effectiveComicStatus = comicStatus ?? chapter.comicImageStatus ?? 'not-started';
  const comic = parseComic(chapter.comic);
  // Panel narration captions shown between the images (webtoon style).
  const captions = (comic?.panels ?? []).map((panel) => panel.scene);
  // First-seen speaker gets the left side, the next the right, etc. - so
  // bubbles deterministically face their speaker.
  const speakerSides = new Map<string, 'left' | 'right'>();
  (comic?.panels ?? []).forEach((panel) =>
    panel.lines.forEach((line) => {
      if (!speakerSides.has(line.speaker)) {
        speakerSides.set(line.speaker, speakerSides.size % 2 === 0 ? 'left' : 'right');
      }
    })
  );

  // Renders one run of text with the tappable highlighted words.
  const renderHighlighted = (text: string, keyPrefix: string) =>
    splitChapterByNewWords(text, chapter.newWords).map((segment, index) =>
      segment.kind === 'text' ? (
        <Text key={`${keyPrefix}-${index}`}>{segment.text}</Text>
      ) : (
        <Text
          key={`${keyPrefix}-${index}`}
          style={segment.entry.kind === 'extracted' ? styles.notebookWord : styles.aiWord}
          onPress={() => setSelectedWord(segment.entry)}
        >
          {segment.text}
        </Text>
      )
    );

  return (
    <>
      <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.s }]}>
        <PrimaryButton title={t('chapter.back')} variant="ghost" onPress={() => router.back()} />

        <View style={styles.pill}>
          <Text style={styles.pillText}>{t('chapter.pill', { number: chapter.chapterNumber })}</Text>
        </View>

        <Text style={styles.title}>{chapter.title ?? chapter.storyTitle}</Text>
        {isComic &&
          (comicPanels ? (
            // Webtoon layout: full-width art panels stacked with no gaps,
            // narration captions between them, and the exact transcript
            // overlaid as speech bubbles (the image model draws art only).
            comicPanels.map((uri, index) => {
              const panel = comic?.panels[index];
              return (
                <Fragment key={index}>
                  {captions[index] ? (
                    <Text style={styles.comicCaption}>{renderHighlighted(captions[index], `cap${index}`)}</Text>
                  ) : null}
                  <View style={styles.panelWrap}>
                    <Image
                      source={{ uri }}
                      style={[styles.comicPanelImage, panelRatios[index] ? { aspectRatio: panelRatios[index] } : null]}
                      resizeMode="cover"
                    />
                    {panel?.lines.map((line, lineIndex) => {
                      const side = speakerSides.get(line.speaker) ?? 'left';
                      return (
                        <View
                          key={lineIndex}
                          style={[
                            styles.bubble,
                            side === 'left' ? styles.bubbleLeft : styles.bubbleRight,
                            { top: spacing.s + lineIndex * 84 },
                          ]}
                        >
                          <Text style={styles.bubbleSpeaker}>{line.speaker}</Text>
                          <Text style={styles.bubbleText}>{renderHighlighted(line.text, `p${index}l${lineIndex}`)}</Text>
                          <View
                            style={[styles.bubbleTail, side === 'left' ? styles.bubbleTailLeft : styles.bubbleTailRight]}
                          />
                        </View>
                      );
                    })}
                  </View>
                </Fragment>
              );
            })
          ) : (
            <View style={styles.comicPending}>
              <ActivityIndicator color={colors.green} />
              <Text style={styles.muted}>
                {effectiveComicStatus === 'failed' ? t('chapter.comicFailed') : t('chapter.comicLoading')}
              </Text>
            </View>
          ))}
        {/* The text with the tappable highlighted words: always for story
            chapters; for comic chapters while the art is not available yet
            (above, the same text lives in the overlaid bubbles). */}
        {(!isComic || !comicPanels) && (
          <Text style={styles.story}>
            {segments.map((segment, index) =>
              segment.kind === 'text' ? (
                <Text key={index}>{segment.text}</Text>
              ) : (
                <Text
                  key={index}
                  style={segment.entry.kind === 'extracted' ? styles.notebookWord : styles.aiWord}
                  onPress={() => setSelectedWord(segment.entry)}
                >
                  {segment.text}
                </Text>
              )
            )}
          </Text>
        )}
      </ScrollView>

      {/* First-visit explanation of the colored, tappable words. */}
      <Modal
        visible={showIntro}
        transparent
        animationType="fade"
        onRequestClose={closeIntro}
      >
        <Pressable style={styles.overlay} onPress={closeIntro}>
          <View style={styles.sheet}>
            <Text style={styles.sheetWord}>{t('chapter.introTitle')}</Text>
            <Text style={styles.sheetDefinition}>
              {t('chapter.introText')}{' '}
              {/* Color-only nested styles: reusing the story's word styles
                  would inject their lineHeight and make this line taller. */}
              <Text style={styles.introNotebookWord}>{t('chapter.introNotebook')}</Text>{' '}
              {t('chapter.introAnd')}{' '}
              <Text style={styles.introAiWord}>{t('chapter.introAi')}</Text>{' '}
              {t('chapter.introTap')}
            </Text>
            <PrimaryButton title={t('chapter.introGotIt')} variant="ghost" onPress={closeIntro} />
          </View>
        </Pressable>
      </Modal>

      {/* Tap-a-word definition sheet. */}
      <Modal
        visible={selectedWord !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedWord(null)}
      >
        <Pressable style={styles.overlay} onPress={() => setSelectedWord(null)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetWord}>{selectedWord?.word}</Text>
            <Text style={styles.sheetDefinition}>
              {selectedWord?.definition ?? t('chapter.noDefinition')}
            </Text>
            <PrimaryButton title={t('chapter.close')} variant="ghost" onPress={() => setSelectedWord(null)} />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.l,
  },
  scroll: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    padding: spacing.l,
    paddingBottom: spacing.xxl,
    gap: spacing.s,
  },
  pill: {
    marginTop: spacing.m,
    alignSelf: 'flex-start',
    backgroundColor: colors.yellow,
    borderRadius: radius.pill,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.m,
  },
  pillText: {
    ...fontFamily(800),
    fontSize: 13,
    letterSpacing: 0.5,
    color: colors.text,
  },
  title: {
    ...typography.h1,
  },
  story: {
    ...typography.reading,
    marginTop: spacing.m,
  },
  // Comic-strip rendering, webtoon style: full-width panels stacked with
  // no borders or gaps so reading scrolls smoothly; each panel is preceded
  // by its narration caption.
  panelWrap: {
    marginTop: spacing.m,
    position: 'relative',
  },
  comicPanelImage: {
    width: '100%',
    aspectRatio: 1, // replaced by the measured ratio once the image is loaded
  },
  comicCaption: {
    ...typography.reading,
    marginTop: spacing.m,
    color: colors.textMuted,
  },
  // Speech bubbles overlaid on the art: the transcript is rendered by the
  // app, so the text is always exact and the vocab words stay tappable.
  bubble: {
    position: 'absolute',
    maxWidth: '62%',
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.text,
    borderRadius: radius.l,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.s,
  },
  bubbleLeft: { left: spacing.s },
  bubbleRight: { right: spacing.s },
  bubbleTail: {
    position: 'absolute',
    bottom: -7,
    width: 12,
    height: 12,
    backgroundColor: colors.white,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.text,
    transform: [{ rotate: '45deg' }],
  },
  bubbleTailLeft: { left: 18 },
  bubbleTailRight: { right: 18 },
  bubbleSpeaker: {
    ...fontFamily(800),
    fontSize: 11,
    color: colors.textMuted,
  },
  bubbleText: {
    ...typography.reading,
    fontSize: 15,
    lineHeight: 21,
  },
  comicPending: {
    marginTop: spacing.m,
    alignItems: 'center',
    gap: spacing.s,
    padding: spacing.l,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.l,
  },
  // Blue = vocabulary the story introduced; green = notebook
  // vocabulary's first appearance. Colour marks the words, with a
  // slightly bolder weight so they read as tappable in running text.
  aiWord: {
    ...typography.reading,
    ...fontFamily(700),
    color: colors.blue,
  },
  notebookWord: {
    ...typography.reading,
    ...fontFamily(700),
    color: colors.green,
  },
  // Popup variants without typography.reading: nested Text inherits the
  // parent's line metrics, keeping the line spacing even.
  introNotebookWord: {
    ...fontFamily(700),
    color: colors.green,
  },
  introAiWord: {
    ...fontFamily(700),
    color: colors.blue,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.l,
  },
  sheet: {
    backgroundColor: colors.white,
    borderRadius: radius.l,
    borderWidth: 2,
    borderColor: colors.border,
    padding: spacing.l,
    width: '100%',
    maxWidth: 340,
    gap: spacing.m,
  },
  sheetWord: {
    ...typography.h2,
  },
  sheetDefinition: {
    ...typography.bodyMuted,
  },
  muted: {
    ...typography.bodyMuted,
  },
});
