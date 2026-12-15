import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import {
  FormatCodes,
  GenreCodes,
  LearningLanguageCodes,
  updateLearningLanguage,
  updatePreferredFormat,
  updatePreferredGenre,
  type LearningLanguageCode,
  type StoryFormat,
  type StoryGenre,
} from '../api';
import PrimaryButton, { Card } from '../components/PrimaryButton';
import { colors, fontFamily, radius, spacing, typography } from '../theme';

type Step = 'language' | 'genre' | 'format' | 'photos';

/**
 * First-run flow for accounts that have not picked a learning language
 * yet: choose the language, then get sent to the photo upload with the
 * "what to photograph" instructions. Reached from the sign-in screen;
 * later language changes happen in Settings and never come back here.
 */
export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const [step, setStep] = useState<Step>('language');
  const [choice, setChoice] = useState<LearningLanguageCode | null>(null);
  // Comedy is the backend default, so it is preselected here.
  const [genre, setGenre] = useState<StoryGenre>('comedy');
  // Story is the backend default format, preselected here too.
  const [format, setFormat] = useState<StoryFormat>('story');

  const learningLabelKeys: Record<LearningLanguageCode, string> = {
    en: 'settings.learningEnglish',
    fr: 'settings.learningFrench',
    es: 'settings.learningSpanish',
    sv: 'settings.learningSwedish',
    it: 'settings.learningItalian',
  };

  const genreLabelKeys: Record<StoryGenre, string> = {
    adventure: 'genres.adventure',
    horror: 'genres.horror',
    comedy: 'genres.comedy',
    romance: 'genres.romance',
  };

  const continueWithChoice = () => {
    if (!choice) {
      return;
    }
    // Best effort, like in Settings: offline keeps the local choice and
    // the next sign-in routes through here again.
    void updateLearningLanguage(choice).catch(() => undefined);
    setStep('genre');
  };

  const continueWithGenre = () => {
    void updatePreferredGenre(genre).catch(() => undefined);
    setStep('format');
  };

  const continueWithFormat = () => {
    void updatePreferredFormat(format).catch(() => undefined);
    setStep('photos');
  };

  const formatLabelKeys: Record<StoryFormat, string> = {
    story: 'formats.story',
    comic: 'formats.comic',
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.l, paddingBottom: insets.bottom + spacing.l },
      ]}
    >
      {step === 'language' ? (
        <Card style={styles.card}>
          <Text style={styles.title}>{t('onboarding.languageTitle')}</Text>
          <Text style={styles.text}>{t('onboarding.languageText')}</Text>
          <View style={styles.options}>
            {LearningLanguageCodes.map((code) => (
              <OptionRow
                key={code}
                label={t(learningLabelKeys[code])}
                selected={choice === code}
                onPress={() => setChoice(code)}
              />
            ))}
          </View>
          <PrimaryButton
            title={t('onboarding.continue')}
            disabled={choice === null}
            onPress={continueWithChoice}
          />
        </Card>
      ) : step === 'format' ? (
        <Card style={styles.card}>
          <Text style={styles.title}>{t('onboarding.formatTitle')}</Text>
          <Text style={styles.text}>{t('onboarding.formatText')}</Text>
          <View style={styles.options}>
            {FormatCodes.map((code) => (
              <OptionRow
                key={code}
                label={t(formatLabelKeys[code])}
                selected={format === code}
                onPress={() => setFormat(code)}
              />
            ))}
          </View>
          <PrimaryButton title={t('onboarding.continue')} onPress={continueWithFormat} />
        </Card>
      ) : step === 'genre' ? (
        <Card style={styles.card}>
          <Text style={styles.title}>{t('onboarding.genreTitle')}</Text>
          <Text style={styles.text}>{t('onboarding.genreText')}</Text>
          <View style={styles.options}>
            {GenreCodes.map((code) => (
              <OptionRow
                key={code}
                label={t(genreLabelKeys[code])}
                selected={genre === code}
                onPress={() => setGenre(code)}
              />
            ))}
          </View>
          <PrimaryButton title={t('onboarding.continue')} onPress={continueWithGenre} />
        </Card>
      ) : (
        <Card style={styles.card}>
          <Text style={styles.title}>{t('onboarding.photosTitle')}</Text>
          <Text style={styles.text}>{t('onboarding.photosText')}</Text>
          <PrimaryButton
            title={t('onboarding.addPhotos')}
            onPress={() => router.replace('/capture?intro=1')}
          />
        </Card>
      )}
    </ScrollView>
  );
}

/** One choice row with the same radio style as the Settings rows. */
function OptionRow({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.optionRow, selected && styles.optionRowSelected]} onPress={onPress}>
      <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{label}</Text>
      <View style={[styles.radio, selected && styles.radioSelected]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.surfaceTint,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.l,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    gap: spacing.m,
  },
  title: {
    ...typography.h1,
    textAlign: 'center',
  },
  text: {
    ...typography.bodyMuted,
    textAlign: 'center',
  },
  options: {
    gap: spacing.s,
    marginVertical: spacing.s,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceTint,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.m,
    paddingVertical: spacing.s,
    paddingHorizontal: spacing.m,
  },
  optionRowSelected: {
    borderColor: colors.green,
  },
  optionText: {
    ...fontFamily(700),
    fontSize: 16,
    color: colors.text,
  },
  optionTextSelected: {
    color: colors.green,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
  },
  radioSelected: {
    borderColor: colors.green,
    backgroundColor: colors.green,
  },
});
