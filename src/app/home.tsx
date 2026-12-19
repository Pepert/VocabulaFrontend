import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import { useTranslation } from 'react-i18next';
import { COGNITO, logoutUrl } from '../config';
import { clearSession } from '../auth';
import { getChapters, getUser, getVocabulary, ApiError, type StoryChapter, type LearningLanguageCode } from '../api';
import { latestChapter } from '../lib/latestChapter';
import PrimaryButton, { Card } from '../components/PrimaryButton';
import { colors, spacing, typography } from '../theme';

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [chapters, setChapters] = useState<StoryChapter[] | null>(null);
  // Vocabulary count drives the Vocabulary button: shown only when there
  // is something to review.
  const [vocabCount, setVocabCount] = useState(0);
  const [learningLanguage, setLearningLanguage] = useState<LearningLanguageCode | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  // Localized name of the learned language for the home sentence, in the
  // UI language (French builds these into a "J'apprends ..." phrase).
  const learningNames: Record<LearningLanguageCode, string> = {
    en: t('home.learningEn'),
    fr: t('home.learningFr'),
    es: t('home.learningEs'),
    sv: t('home.learningSv'),
    it: t('home.learningIt'),
  };

  // Refetch on every focus: coming back from the chapter generated for a
  // new capture must re-enable the Chapters button, which depends on the
  // count just changing on the server. The learning language follows too,
  // so a change made in Settings is reflected right away.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      getChapters()
        .then((response) => {
          if (!cancelled) {
            setChapters(response.chapters);
          }
        })
        .catch((e: unknown) => {
          if (cancelled) {
            return;
          }
          if (e instanceof ApiError && e.status === 401) {
            // Session expired: back to the sign-in screen.
            router.replace('/');
            return;
          }
          setError(String(e));
        });

      getUser()
        .then((user) => {
          if (cancelled) {
            return;
          }
          if (user.learningLanguage == null) {
            // The sign-in screen routes fresh accounts to onboarding; this
            // is the fallback for an account that still has no language
            // (e.g. the onboarding call failed offline).
            router.replace('/onboarding');
            return;
          }
          setLearningLanguage(user.learningLanguage);
        })
        .catch(() => {
          // Offline or expired: the chapters call decides what happens.
        });

      getVocabulary()
        .then((vocab) => {
          if (!cancelled) {
            setVocabCount(vocab.chapters.reduce((sum, c) => sum + c.words.length, 0));
          }
        })
        .catch(() => {
          // Offline: keep the last known count.
        });

      return () => {
        cancelled = true;
      };
    }, [router])
  );

  const signOut = async () => {
    // Ephemeral like the sign-in flow: no "wants to use … to sign in" sheet.
    const outcome = await WebBrowser.openAuthSessionAsync(logoutUrl(), COGNITO.nativeCallback, {
      preferEphemeralSession: true,
    });
    // Cancelled the pop-up? Stay signed in instead of dropping the session.
    if (outcome.type === 'cancel' || outcome.type === 'dismiss') {
      return;
    }
    await clearSession();
    router.replace('/');
  };

  // Latest chapter first, so the home card can deep-link straight into it.
  const latest = chapters ? latestChapter(chapters) : null;

  return (
    // ScrollView + footer in normal flow: with large system text the
    // content grows past one screen and must scroll instead of overlapping
    // the footer (which used to be absolutely positioned at the bottom).
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + spacing.m }]}
    >
      <View style={styles.container}>
        <Text style={styles.title}>{t('home.title')}</Text>
        {learningLanguage && (
          <Text style={styles.subtitle}>
            {t('home.learning', { language: learningNames[learningLanguage] })}
          </Text>
        )}

        {error ? (
          <Text style={styles.error}>{t('home.loadError', { error })}</Text>
        ) : learningLanguage === undefined || learningLanguage === null ? (
          // undefined = still loading; null = the focus effect is
          // redirecting to the onboarding flow.
          <ActivityIndicator color={colors.blue} />
        ) : chapters === null ? (
          <ActivityIndicator color={colors.blue} />
        ) : chapters.length === 0 ? (
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>{t('home.emptyTitle')}</Text>
            <Text style={styles.cardText}>{t('home.emptyText')}</Text>
          </Card>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('home.chapters')}
            onPress={() => latest && router.push(`/chapter/${latest.chapterNumber}`)}
            style={({ pressed }) => [pressed && styles.cardPressed]}
          >
            <Card style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{t('home.chapter', { count: chapters.length })}</Text>
                <Text style={styles.chevron}>›</Text>
              </View>
              <Text style={styles.cardText}>
                {chapters.length === 1 ? t('home.oneChapter') : t('home.manyChapters', { count: chapters.length })}
              </Text>
            </Card>
          </Pressable>
        )}

        {learningLanguage !== null && learningLanguage !== undefined && (
          <View style={styles.actions}>
            <PrimaryButton
              title={t('home.createChapter')}
              disabled={chapters === null}
              onPress={() => router.push('/capture')}
            />
            <PrimaryButton
              title={t('home.chapters')}
              variant="blue"
              disabled={!chapters || chapters.length === 0}
              onPress={() => router.push('/chapters')}
            />
            {vocabCount > 0 && (
              <PrimaryButton
                title={t('home.vocabulary')}
                variant="ghost"
                onPress={() => router.push('/vocabulary')}
              />
            )}
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          title={t('home.settings')}
          variant="ghost"
          onPress={() => router.push('/settings')}
          style={styles.settingsButton}
        />
        <PrimaryButton title={t('home.signOut')} variant="ghost" onPress={signOut} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.surfaceTint,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.l,
  },
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.s,
  },
  title: {
    ...typography.h1,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodyMuted,
    fontWeight: '700',
    textAlign: 'center',
  },
  card: {
    marginTop: spacing.l,
    width: '100%',
    maxWidth: 360,
  },
  cardPressed: {
    transform: [{ translateY: 2 }],
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.s,
  },
  cardTitle: {
    ...typography.h2,
    flexShrink: 1,
  },
  chevron: {
    ...typography.h2,
    color: colors.blue,
  },
  cardText: {
    ...typography.bodyMuted,
    marginTop: spacing.xs,
  },
  actions: {
    marginTop: spacing.xl,
    width: '100%',
    maxWidth: 360,
    gap: spacing.m,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap', // large device fonts: the two buttons stack instead of overflowing
    justifyContent: 'center',
    gap: spacing.s,
    marginTop: spacing.l,
  },
  settingsButton: {
    minHeight: 48,
  },
  error: {
    ...typography.bodyMuted,
    color: colors.red,
    textAlign: 'center',
  },
});
