import { useCallback, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import PrimaryButton from '../components/PrimaryButton';
import {
  updateLearningLanguage,
  updatePreferredFormat,
  updatePreferredGenre,
  getUser,
  deleteAccount,
  LearningLanguageCodes,
  GenreCodes,
  FormatCodes,
  type LearningLanguageCode,
  type StoryFormat,
  type StoryGenre,
} from '../api';
import { clearSession } from '../auth';
import { type AppLanguage } from '../i18n';
import { useLanguage } from '../i18n/useLanguage';
import { colors, fontFamily, radius, spacing, typography } from '../theme';

/**
 * Account settings. "General" unfolds like in most modern apps, ready to
 * host future sections (profile, account, plan, contact, ...). It holds
 * the app's UI language and the language the user is learning.
 */
export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const [learningLanguage, setLearningLanguage] = useState<LearningLanguageCode | null | undefined>(undefined);
  const [preferredGenre, setPreferredGenre] = useState<StoryGenre | null | undefined>(undefined);
  const [preferredFormat, setPreferredFormat] = useState<StoryFormat | null | undefined>(undefined);
  const [openSection, setOpenSection] = useState<'general' | 'account' | null>(null);

  // Refresh on every focus: the learning language can change on another
  // device (or through the home screen's prompt) and must stay current.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getUser()
        .then((user) => {
          if (!cancelled) {
            setLearningLanguage(user.learningLanguage ?? null);
            setPreferredGenre(user.preferredGenre ?? null);
            setPreferredFormat(user.preferredFormat ?? null);
          }
        })
        .catch(() => {
          // Offline: keep showing the last known choice.
        });
      return () => {
        cancelled = true;
      };
    }, [])
  );

  const chooseLearningLanguage = (choice: LearningLanguageCode) => {
    setLearningLanguage(choice);
    // Best effort: the offline case keeps the local choice for this view.
    updateLearningLanguage(choice).catch(() => undefined);
  };

  const chooseGenre = (choice: StoryGenre) => {
    setPreferredGenre(choice);
    updatePreferredGenre(choice).catch(() => undefined);
  };

  const genreLabelKeys: Record<StoryGenre, string> = {
    adventure: 'genres.adventure',
    horror: 'genres.horror',
    comedy: 'genres.comedy',
    romance: 'genres.romance',
  };
  const genreRows = GenreCodes.map((code) => ({ code, label: t(genreLabelKeys[code]) }));

  const chooseFormat = (choice: StoryFormat) => {
    setPreferredFormat(choice);
    updatePreferredFormat(choice).catch(() => undefined);
  };
  const formatLabelKeys: Record<StoryFormat, string> = {
    story: 'formats.story',
    comic: 'formats.comic',
  };
  const formatRows = FormatCodes.map((code) => ({ code, label: t(formatLabelKeys[code]) }));

  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // The API deletes the identity before any data, so a failure leaves the
  // account intact - the modal simply reports and lets the user retry.
  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteAccount();
      await clearSession();
      router.replace('/');
    } catch {
      setDeleteError(t('settings.deleteError'));
      setDeleting(false);
    }
  };

  const learningLabelKeys: Record<LearningLanguageCode, string> = {
    en: 'settings.learningEnglish',
    fr: 'settings.learningFrench',
    es: 'settings.learningSpanish',
    sv: 'settings.learningSwedish',
    it: 'settings.learningItalian',
  };

  const learningRows: { code: LearningLanguageCode; label: string }[] = LearningLanguageCodes.map((code) => ({
    code,
    label: t(learningLabelKeys[code]),
  }));

  const uiRows: { language: AppLanguage; label: string }[] = [
    { language: 'en', label: t('settings.languageEnglish') },
    { language: 'fr', label: t('settings.languageFrench') },
  ];

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.s }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <PrimaryButton title={`‹ ${t('common.home')}`} variant="ghost" onPress={() => router.back()} />
      <Text style={styles.title}>{t('settings.title')}</Text>

      <Pressable
        style={[styles.sectionHeader, openSection === 'general' && styles.sectionHeaderOpen]}
        onPress={() => setOpenSection(openSection === 'general' ? null : 'general')}
      >
        <Text style={styles.sectionTitle}>{t('settings.general')}</Text>
        <Text style={styles.chevron}>{openSection === 'general' ? '⌃' : '⌄'}</Text>
      </Pressable>

      {openSection === 'general' && (
        <View style={[styles.section, styles.sectionAttached]}>
          {learningLanguage === undefined ? (
            <ActivityIndicator color={colors.green} />
          ) : (
            <>
              <Text style={styles.sectionLabel}>{t('settings.learningLanguage')}</Text>
              <Text style={styles.sectionHint}>{t('settings.learningHint')}</Text>
              {learningRows.map((row) => (
                <OptionRow
                  key={row.code}
                  label={row.label}
                  selected={learningLanguage === row.code}
                  onPress={() => chooseLearningLanguage(row.code)}
                />
              ))}

              <Text style={[styles.sectionLabel, styles.groupGap]}>{t('settings.genreLabel')}</Text>
              <Text style={styles.sectionHint}>{t('settings.genreHint')}</Text>
              {preferredGenre === undefined ? (
                <ActivityIndicator color={colors.green} />
              ) : (
                genreRows.map((row) => (
                  <OptionRow
                    key={row.code}
                    label={row.label}
                    selected={(preferredGenre ?? 'comedy') === row.code}
                    onPress={() => chooseGenre(row.code)}
                  />
                ))
              )}

              <Text style={[styles.sectionLabel, styles.groupGap]}>{t('settings.formatLabel')}</Text>
              <Text style={styles.sectionHint}>{t('settings.formatHint')}</Text>
              {preferredFormat === undefined ? (
                <ActivityIndicator color={colors.green} />
              ) : (
                formatRows.map((row) => (
                  <OptionRow
                    key={row.code}
                    label={row.label}
                    selected={(preferredFormat ?? 'story') === row.code}
                    onPress={() => chooseFormat(row.code)}
                  />
                ))
              )}
            </>
          )}
        </View>
      )}

      <Pressable
        style={[
          styles.sectionHeader,
          styles.groupGap,
          openSection === 'account' && styles.sectionHeaderOpen,
        ]}
        onPress={() => setOpenSection(openSection === 'account' ? null : 'account')}
      >
        <Text style={styles.sectionTitle}>{t('settings.account')}</Text>
        <Text style={styles.chevron}>{openSection === 'account' ? '⌃' : '⌄'}</Text>
      </Pressable>

      {openSection === 'account' && (
        <View style={[styles.section, styles.sectionAttached]}>
          <Text style={styles.sectionLabel}>{t('settings.language')}</Text>
          <Text style={styles.sectionHint}>{t('settings.languageHint')}</Text>
          {uiRows.map((row) => (
            <OptionRow
              key={row.language}
              label={row.label}
              selected={language === row.language}
              onPress={() => setLanguage(row.language)}
            />
          ))}

          <Pressable style={[styles.linkRow, styles.groupGap]} onPress={() => router.push('/tou')}>
            <Text style={styles.linkText}>{t('settings.termsOfUse')}</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>

          <Text style={[styles.sectionLabel, styles.dangerGap]}>{t('settings.dangerZone')}</Text>
          <View style={[styles.section, styles.dangerSection]}>
            <Text style={styles.sectionHint}>{t('settings.deleteHint')}</Text>
            <PrimaryButton
              title={t('settings.deleteAccount')}
              variant="danger"
              onPress={() => {
                setDeleteError(null);
                setConfirmingDelete(true);
              }}
            />
          </View>
        </View>
      )}

      </ScrollView>

      <Modal
        visible={confirmingDelete}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!deleting) {
            setConfirmingDelete(false);
          }
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{t('settings.deleteConfirmTitle')}</Text>
            <Text style={styles.sectionHint}>{t('settings.deleteConfirmBody')}</Text>
            {deleteError !== null && <Text style={styles.modalError}>{deleteError}</Text>}
            <PrimaryButton
              title={deleting ? t('settings.deleteWorking') : t('settings.deleteAccount')}
              variant="danger"
              disabled={deleting}
              onPress={confirmDelete}
            />
            <PrimaryButton
              title={t('settings.cancel')}
              variant="ghost"
              disabled={deleting}
              onPress={() => setConfirmingDelete(false)}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

/** One choice row with the shared radio style. */
function OptionRow({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      style={[styles.optionRow, selected && styles.optionRowSelected]}
      onPress={onPress}
    >
      <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{label}</Text>
      <View style={[styles.radio, selected && styles.radioSelected]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceTint,
    padding: spacing.l,
  },
  // Everything scrolls: an open General section plus the danger zone no
  // longer fits on small screens (e.g. iPhone SE).
  scrollContent: {
    paddingBottom: spacing.l,
  },
  title: {
    ...typography.h1,
    marginTop: spacing.s,
    marginBottom: spacing.m,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.l,
    paddingVertical: spacing.m,
    paddingHorizontal: spacing.m,
  },
  sectionTitle: {
    ...typography.h2,
  },
  // When a section is open, the header and its content render as one box:
  // the header loses its bottom edge, the content its top edge and margin.
  sectionHeaderOpen: {
    borderBottomWidth: 0,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  sectionAttached: {
    marginTop: 0,
    borderTopWidth: 0,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  chevron: {
    ...typography.h2,
    color: colors.blue,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.l,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.l,
    paddingVertical: spacing.m,
    paddingHorizontal: spacing.m,
  },
  linkText: {
    ...typography.body,
    color: colors.blue,
    fontWeight: '700',
  },
  section: {
    marginTop: spacing.m,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.l,
    padding: spacing.m,
    gap: spacing.s,
  },
  sectionLabel: {
    ...typography.h2,
    fontSize: 17,
  },
  sectionHint: {
    ...typography.bodyMuted,
  },
  groupGap: {
    marginTop: spacing.m,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.s + 2,
    paddingHorizontal: spacing.m,
    borderRadius: radius.m,
    borderWidth: 2,
    borderColor: colors.border,
  },
  optionRowSelected: {
    borderColor: colors.green,
    backgroundColor: colors.surfaceTint,
  },
  optionText: {
    ...typography.bodyMuted,
    ...fontFamily(700),
  },
  optionTextSelected: {
    color: colors.text,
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
  dangerGap: {
    marginTop: spacing.xl,
    color: colors.red,
  },
  dangerSection: {
    borderColor: colors.red,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.l,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.l,
    padding: spacing.l,
    gap: spacing.m,
  },
  modalTitle: {
    ...typography.h2,
    fontSize: 17,
  },
  modalError: {
    ...typography.bodyMuted,
    color: colors.red,
  },
});
