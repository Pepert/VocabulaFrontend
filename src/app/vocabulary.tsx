import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { getVocabulary, ApiError, type VocabularyReview } from '../api';
import { filterVocabularySections } from '../lib/vocabularySections';
import PrimaryButton from '../components/PrimaryButton';
import { colors, fontFamily, radius, spacing, typography } from '../theme';

/** Review page: every word the story has taught so far, grouped by chapter. */
export default function VocabularyScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const [vocab, setVocab] = useState<VocabularyReview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  // Which chapter sections have their "extra notebook words" unfolded.
  const [openExtras, setOpenExtras] = useState<Record<number, boolean>>({});

  useEffect(() => {
    getVocabulary()
      .then(setVocab)
      .catch((e: unknown) => {
        if (e instanceof ApiError && e.status === 401) {
          router.replace('/');
          return;
        }
        setError(String(e));
      });
  }, [router]);

  const sections = useMemo(
    () => (vocab === null ? [] : filterVocabularySections(vocab.chapters, query)),
    [vocab, query]
  );

  const toggleExtras = (chapterNumber: number) =>
    setOpenExtras((current) => ({ ...current, [chapterNumber]: !current[chapterNumber] }));

  const renderWordRow = (word: (typeof sections)[number]['words'][number]) => (
    <View key={word.word} style={styles.row}>
      <Text
        style={[
          styles.word,
          // Same colour coding as the chapter page: green = notebook
          // (extracted), blue = introduced by the story (ai).
          word.kind === 'extracted' ? styles.wordNotebook : styles.wordAi,
        ]}
      >
        {word.word}
      </Text>
      <Text style={styles.muted}>{word.definition ?? ''}</Text>
    </View>
  );

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.s }]}
      data={sections}
      keyExtractor={(section) => String(section.chapter.chapterNumber)}
      ListHeaderComponent={
        <View style={styles.header}>
          <PrimaryButton title={`‹ ${t('common.home')}`} variant="ghost" onPress={() => router.back()} />
          <Text style={styles.title}>{t('vocabulary.title')}</Text>
          <TextInput
            style={styles.search}
            value={query}
            onChangeText={setQuery}
            placeholder={t('vocabulary.searchPlaceholder')}
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      }
      ListEmptyComponent={
        error ? (
          <Text style={styles.error}>{t('home.loadError', { error })}</Text>
        ) : vocab === null ? (
          <ActivityIndicator color={colors.blue} />
        ) : (
          <Text style={styles.muted}>{t('vocabulary.empty')}</Text>
        )
      }
      renderItem={({ item }) => {
        const open = openExtras[item.chapter.chapterNumber] === true;
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {t('vocabulary.chapterTitle', {
                number: item.chapter.chapterNumber,
                title: item.chapter.title,
              })}
            </Text>
            {item.words.map(renderWordRow)}
            {item.extraWords.length > 0 && (
              <>
                <Pressable
                  style={styles.extraToggle}
                  onPress={() => toggleExtras(item.chapter.chapterNumber)}
                  accessibilityRole="button"
                  accessibilityLabel={t('vocabulary.extraToggle', { count: item.extraWords.length })}
                >
                  <Text style={styles.extraToggleText}>
                    {t('vocabulary.extraToggle', { count: item.extraWords.length })}
                  </Text>
                  <Text style={styles.extraChevron}>{open ? '⌃' : '⌄'}</Text>
                </Pressable>
                {open && item.extraWords.map(renderWordRow)}
              </>
            )}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: colors.surfaceTint,
  },
  content: {
    padding: spacing.l,
    paddingBottom: spacing.xxl + spacing.s,
  },
  header: {
    marginBottom: spacing.m,
    gap: spacing.m,
  },
  title: {
    ...typography.h1,
  },
  search: {
    ...typography.body,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.m,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.m,
    color: colors.text,
  },
  section: {
    marginBottom: spacing.m,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 16,
    padding: spacing.m,
    gap: spacing.s,
  },
  sectionTitle: {
    ...typography.h2,
    fontSize: 17,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.m,
  },
  word: {
    ...typography.body,
    fontWeight: '700',
  },
  wordNotebook: {
    color: colors.green,
  },
  wordAi: {
    color: colors.blue,
  },
  muted: {
    ...typography.bodyMuted,
    flexShrink: 1,
    textAlign: 'right',
  },
  extraToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
    paddingVertical: spacing.xs,
  },
  extraToggleText: {
    ...typography.bodyMuted,
    ...fontFamily(700),
    color: colors.textMuted,
  },
  extraChevron: {
    ...typography.bodyMuted,
    color: colors.textMuted,
  },
  error: {
    ...typography.bodyMuted,
    color: colors.red,
    textAlign: 'center',
  },
});
