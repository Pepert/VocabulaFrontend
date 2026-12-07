import type { CurrentUser } from '../api';
import type { AppLanguage } from '../i18n';

export type SignInLanguageResolution = {
  /** Language the app should switch to now, or null to leave it as is. */
  uiLanguage: AppLanguage | null;
  /**
   * Pre-sign-in picker choice to persist as the account's default, or
   * null when the account already has a language (or the fetch failed):
   * the sign-in picker must never override an existing account.
   */
  persistChoice: AppLanguage | null;
};

/**
 * Resolves the UI language right after sign-in. The account's stored
 * language always wins; the choice made on the sign-in screen only becomes
 * the account's default when the account has none yet (new accounts), and
 * only when the profile fetch succeeded (user != null) - a failed fetch
 * must not overwrite an existing preference with the picker's value.
 */
export function resolveSignInLanguage(
  user: Pick<CurrentUser, 'language'> | null,
  preSigninChoice: AppLanguage | null
): SignInLanguageResolution {
  if (!user) {
    return { uiLanguage: null, persistChoice: null };
  }
  const account = user.language as AppLanguage | null | undefined;
  if (account) {
    return { uiLanguage: account, persistChoice: null };
  }
  if (preSigninChoice) {
    return { uiLanguage: preSigninChoice, persistChoice: preSigninChoice };
  }
  return { uiLanguage: null, persistChoice: null };
}
