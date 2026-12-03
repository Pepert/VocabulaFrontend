import { ScrollView, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import PrimaryButton from '../components/PrimaryButton';
import { colors, spacing, typography } from '../theme';

/** Terms of use page, routed as /tou. Static legal text, localized. */
export default function TermsOfUseScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.s }]}
    >
      <PrimaryButton title={`‹ ${t('common.home')}`} variant="ghost" onPress={() => router.back()} />
      <Text style={styles.title}>{t('tou.title')}</Text>
      {(['p1', 'p2', 'p3', 'p4', 'p5'] as const).map((key) => (
        <Text key={key} style={styles.paragraph}>
          {t(`tou.${key}`)}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.surfaceTint,
  },
  content: {
    padding: spacing.l,
    paddingBottom: spacing.xxl,
  },
  title: {
    ...typography.h1,
    marginTop: spacing.m,
    marginBottom: spacing.m,
  },
  paragraph: {
    ...typography.body,
    marginBottom: spacing.m,
  },
});
