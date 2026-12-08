import { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { getChapters, ApiError, type NewWordDefinition, type StoryChapter } from '../../api';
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
  const comic = parseComic(chapter.comic);

  // Renders one run of text with the tappable highlighted words.
  const renderText = (text: string, keyPrefix: string) =>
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
        {comic ? (
          comic.panels.map((panel, panelIndex) => (
            <View key={panelIndex} style={styles.panel}>
              <Text style={styles.panelScene}>{panel.scene}</Text>
              {panel.lines.map((line, lineIndex) => (
                <View key={lineIndex} style={styles.bubble}>
                  <Text style={styles.speaker}>{line.speaker}</Text>
                  <Text style={styles.bubbleText}>{renderText(line.text, `p${panelIndex}l${lineIndex}`)}</Text>
                </View>
              ))}
            </View>
          ))
        ) : (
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
  // Comic-strip rendering: one card per panel, dialogue in bubbles.
  panel: {
    marginTop: spacing.m,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  panelScene: {
    ...typography.h2,
    fontSize: 16,
  },
  bubble: {
    alignSelf: 'flex-start',
    maxWidth: '90%',
    backgroundColor: colors.surfaceTint,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.l,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.m,
  },
  speaker: {
    ...fontFamily(800),
    fontSize: 12,
    color: colors.textMuted,
  },
  bubbleText: {
    ...typography.reading,
    fontSize: 16,
    lineHeight: 24,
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
