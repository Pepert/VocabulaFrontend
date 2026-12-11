import { ComponentRef, Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Modal, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { getAdjacentChapters } from '../../lib/chapterNavigation';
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
  // null = still loading; once loaded, chapter is undefined when not found.
  const [chapters, setChapters] = useState<StoryChapter[] | null>(null);
  const chapter = chapters?.find((c) => c.chapterNumber === chapterNumber);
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
      .then((response) => setChapters(response.chapters))
      .catch(async (e: unknown) => {
        if (e instanceof ApiError && e.status === 401) {
          router.replace('/');
          return;
        }
        setChapters([]);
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

  // Prev/next chapter in reading order, for the buttons and the swipe.
  // (Hooks must run before the early returns below.)
  const adjacent = getAdjacentChapters(chapters ?? [], chapterNumber);
  // Chapter we arrived from, so going back to it can use router.back() -
  // a pop reveals the screen from the LEFT, which is the expected direction
  // for "previous chapter" (push always slides in from the right on iOS).
  const [cameFrom, setCameFrom] = useState<number | undefined>(undefined);
  const navigate = useCallback(
    (target: number | undefined, isPrevious: boolean) => {
      if (target === undefined) {
        return;
      }
      const useBack = isPrevious && cameFrom === target;
      setCameFrom(chapterNumber);
      if (useBack) {
        router.back();
      } else {
        router.push(`/chapter/${target}`);
      }
    },
    [cameFrom, chapterNumber, router]
  );
  // Swipe left = next chapter, swipe right = previous chapter (page-turn).
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          Math.abs(gesture.dx) > 24 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dx <= -60) {
            navigate(adjacent.next, false);
          } else if (gesture.dx >= 60) {
            navigate(adjacent.previous, true);
          }
        },
      }),
    [navigate, adjacent.previous, adjacent.next]
  );

  // Navigating to another chapter reuses this screen (same route, new
  // param): reset the comic state during render (derived-state pattern) so
  // nothing from the previous chapter bleeds into the new one, and scroll
  // back to the top in an effect.
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [resetChapter, setResetChapter] = useState(chapterNumber);
  if (resetChapter !== chapterNumber) {
    setResetChapter(chapterNumber);
    setComicPanels(null);
    setPanelRatios([]);
    setComicStatus(null);
  }
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
    comicTriggeredRef.current = false;
  }, [chapterNumber]);

  if (chapters === null) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.green} />
      </View>
    );
  }

  if (chapter === undefined) {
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
    <View style={styles.screen} {...panResponder.panHandlers}>
      <ScrollView ref={scrollRef} style={styles.scroll} contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.s }]}>
        {/* dismissTo (not back): swipe navigation stacks chapter screens, so
            back() would land on the previous chapter, not the list. */}
        <PrimaryButton title={t('chapter.back')} variant="ghost" onPress={() => router.dismissTo('/chapters')} />

        <View style={styles.pill}>
          <Text style={styles.pillText}>{t('chapter.pill', { number: chapter.chapterNumber })}</Text>
        </View>

        <Text style={styles.title}>{chapter.title ?? chapter.storyTitle}</Text>
        {isComic &&
          (comicPanels ? (
            // Webtoon layout: full-width art panels stacked with no borders or
            // gaps, narration captions between them. The dialogue is lettered
            // into the art by the image model.
            comicPanels.map((uri, index) => (
              <Fragment key={index}>
                {captions[index] ? (
                  <Text style={styles.comicCaption}>{renderHighlighted(captions[index], `cap${index}`)}</Text>
                ) : null}
                <Image
                  source={{ uri }}
                  style={[styles.comicPanelImage, panelRatios[index] ? { aspectRatio: panelRatios[index] } : null]}
                  resizeMode="cover"
                />
              </Fragment>
            ))
          ) : (
            <View style={styles.comicPending}>
              <ActivityIndicator color={colors.green} />
              <Text style={styles.muted}>
                {effectiveComicStatus === 'failed' ? t('chapter.comicFailed') : t('chapter.comicLoading')}
              </Text>
            </View>
          ))}
        {/* The dialogue transcript (comic chapters) or the story text, with
            the tappable highlighted words. */}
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

        {/* Direct navigation to the neighbouring chapters (swipe works too). */}
        <View style={styles.chapterNav}>
          <PrimaryButton
            title={t('chapter.previous', { number: adjacent.previous ?? chapterNumber })}
            variant="ghost"
            disabled={adjacent.previous === undefined}
            onPress={() => navigate(adjacent.previous, true)}
            style={styles.chapterNavButton}
          />
          <PrimaryButton
            title={t('chapter.next', { number: adjacent.next ?? chapterNumber })}
            variant="ghost"
            disabled={adjacent.next === undefined}
            onPress={() => navigate(adjacent.next, false)}
            style={styles.chapterNavButton}
          />
        </View>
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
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
  // Prev/next chapter navigation at the bottom of the page.
  chapterNav: {
    marginTop: spacing.l,
    flexDirection: 'row',
    gap: spacing.s,
  },
  chapterNavButton: {
    flex: 1,
  },
  // Comic-strip rendering, webtoon style: full-width panels stacked with
  // no borders or gaps so reading scrolls smoothly; each panel is preceded
  // by its narration caption.
  comicPanelImage: {
    width: '100%',
    aspectRatio: 1, // replaced by the measured ratio once the image is loaded
    marginTop: spacing.m,
  },
  comicCaption: {
    ...typography.reading,
    marginTop: spacing.m,
    color: colors.textMuted,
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
