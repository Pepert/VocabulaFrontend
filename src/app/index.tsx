import { exchangeCodeAsync, makeRedirectUri, useAutoDiscovery, useAuthRequest } from 'expo-auth-session';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COGNITO, cognitoLangExtraParams } from '../config';
import { loadSession, saveSession } from '../auth';
import { getUser, updateUserLanguage, type CurrentUser } from '../api';
import { routeAfterSignIn } from '../lib/onboarding';
import { resolveSignInLanguage } from '../lib/signInLanguage';
import i18n, { getPreSigninChoice, type AppLanguage } from '../i18n';
import { storeLanguage } from '../i18n/storage';
import PrimaryButton, { Card } from '../components/PrimaryButton';
import { useLanguage } from '../i18n/useLanguage';
import { colors, fontFamily, radius, spacing, typography } from '../theme';

/**
 * Deep link Cognito redirects to after sign-in. In development builds this
 * resolves to the app's registered scheme (vocabula://callback); it is
 * listed as a callback URL on the Cognito app client.
 */
function useRedirectUri(): string {
  return useMemo(() => makeRedirectUri({ native: COGNITO.nativeCallback }), []);
}

/**
 * Applies the post-sign-in language rule: the account's stored language
 * always wins for the UI; the sign-in picker choice is only persisted as
 * the default for brand-new accounts (see resolveSignInLanguage).
 */
function applySignInLanguage(user: CurrentUser | null): void {
  const { uiLanguage, persistChoice } = resolveSignInLanguage(
    user,
    getPreSigninChoice(),
    (i18n.language as AppLanguage) ?? 'en'
  );
  if (persistChoice) {
    // Best effort: the app already displays the choice; persisting it also
    // teaches the backend which language to define words in.
    void updateUserLanguage(persistChoice).catch(() => undefined);
  }
  if (uiLanguage) {
    void i18n.changeLanguage(uiLanguage);
    void storeLanguage(uiLanguage);
  }
}

export default function SignInScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { language, setLanguage } = useLanguage();
  const discovery = useAutoDiscovery(COGNITO.issuer);
  const redirectUri = useRedirectUri();
  const [request, result, promptAsync] = useAuthRequest(
    {
      clientId: COGNITO.clientId,
      scopes: [...COGNITO.scopes],
      redirectUri,
      responseType: 'code',
      usePKCE: true,
      // Localize the Cognito hosted page to the language picked above.
      extraParams: cognitoLangExtraParams(language),
    },
    discovery
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // While the stored session is being read, render a spinner instead of
  // the sign-in form, so a signed-in cold start does not flash it.
  const [checkingSession, setCheckingSession] = useState(true);

  // Already signed in? Skip ahead - to onboarding when the account has
  // no learning language yet, to home otherwise. A failed profile fetch
  // falls back to home, which keeps its own loading/error handling.
  useEffect(() => {
    loadSession()
      .then(async (session) => {
        if (!session) {
          return;
        }
        const user = await getUser().catch(() => null);
        applySignInLanguage(user);
        router.replace(routeAfterSignIn(user));
      })
      .finally(() => setCheckingSession(false));
  }, [router]);

  // Exchange the authorization code for tokens once the browser flow returns.
  // The pool client is public (no secret) and the flow uses PKCE, so the
  // exchange happens in the app.
  useEffect(() => {
    if (result?.type !== 'success' || !discovery || !request || !busy) {
      return;
    }

    exchangeCodeAsync(
      {
        clientId: COGNITO.clientId,
        code: result.params.code!,
        redirectUri,
        extraParams: { code_verifier: request.codeVerifier ?? '' },
      },
      discovery
    )
      .then(async (tokens) => {
        await saveSession({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken ?? undefined,
          issuedAt: tokens.issuedAt,
          expiresIn: tokens.expiresIn,
        });
        // Fresh accounts land on the onboarding flow (language choice,
        // then first photo upload); everyone else goes straight home.
        const user = await getUser().catch(() => null);
        applySignInLanguage(user);
        router.replace(routeAfterSignIn(user));
      })
      .catch((e: unknown) => {
        setError(String(e));
        setBusy(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, busy]);

  if (checkingSession) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color={colors.green} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Hero on a floating card, like every other screen's content. */}
      <Card style={styles.card}>
        <Image
          source={require('../../assets/branding/app/icon.png')}
          style={styles.badge}
        />
        <Text style={styles.title}>Vocabula</Text>
        <Text style={styles.subtitle}>{t('signin.tagline')}</Text>

        {/* Language can be chosen before signing in; the choice becomes the
            account's default if the account has none yet. */}
        <View style={styles.languageRow}>
          {(["en", "fr"] as const).map((code) => (
            <Pressable
              key={code}
              onPress={() => setLanguage(code)}
              style={[styles.languageOption, language === code && styles.languageOptionSelected]}
            >
              <Text style={[styles.languageLabel, language === code && styles.languageLabelSelected]}>
                {code === 'en' ? t('settings.languageEnglish') : t('settings.languageFrench')}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <View style={styles.button}>
        {busy ? (
          <ActivityIndicator color={colors.green} />
        ) : (
          <PrimaryButton
            title={t('signin.signin')}
            disabled={!request}
            onPress={async () => {
              setError(null);
              setBusy(true);
              // Ephemeral session: skips the ASWebAuthenticationSession
              // "wants to use … to sign in" consent sheet. The app keeps its
              // own tokens in SecureStore, so this only drops the hosted
              // UI's Safari cookie (no SSO back-in after sign-out).
              const outcome = await promptAsync({ preferEphemeralSession: true });
              if (outcome.type === 'success') {
                return; // the exchange effect takes over from here
              }
              // The user backed out (cancel/dismiss) or the browser flow
              // failed before redirecting: end the loading state instead
              // of spinning forever.
              if (outcome.type === 'error') {
                setError(
                  outcome.params?.error_description ??
                    outcome.params?.error ??
                    t('signin.unknownError')
                );
              }
              setBusy(false);
            }}
          />
        )}
      </View>
      {error && (
        <Text style={styles.error}>{t('signin.signinFailed', { error })}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surfaceTint,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.l,
    gap: spacing.s,
  },
  card: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
    paddingVertical: spacing.xl,
  },
  badge: {
    width: 96,
    height: 96,
    borderRadius: 28,
    marginBottom: spacing.s,
  },
  title: {
    ...typography.h1,
  },
  subtitle: {
    ...typography.bodyMuted,
    textAlign: 'center',
    maxWidth: 260,
  },
  languageRow: {
    flexDirection: 'row',
    marginTop: spacing.m,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: radius.pill,
    padding: 2,
  },
  languageOption: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.m,
    borderRadius: radius.pill,
  },
  languageOptionSelected: {
    backgroundColor: colors.surfaceTint,
  },
  languageLabel: {
    ...fontFamily(700),
    fontSize: 14,
    color: colors.text,
  },
  languageLabelSelected: {
    color: colors.green,
  },
  button: {
    marginTop: spacing.m,
    width: '100%',
    maxWidth: 360,
  },
  error: {
    ...typography.bodyMuted,
    color: colors.red,
    textAlign: 'center',
  },
});
