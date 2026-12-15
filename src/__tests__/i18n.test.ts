import { getLocales } from 'expo-localization';
import * as SecureStore from 'expo-secure-store';
import en from '../i18n/en';
import fr from '../i18n/fr';
import { storeLanguage, loadStoredLanguage } from '../i18n/storage';
import i18next, {
  deviceLanguage,
  defaultLanguage,
  setPreSigninChoice,
  SupportedLanguages,
} from '../i18n';

jest.mock('expo-secure-store', () => ({
  __esModule: true,
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
}));

jest.mock('expo-localization', () => ({
  __esModule: true,
  getLocales: jest.fn(() => []),
}));

describe('stored language (cold-start hint)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('round-trips a supported language through the keychain', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('fr');
    await expect(loadStoredLanguage()).resolves.toBe('fr');
    expect(SecureStore.getItemAsync).toHaveBeenCalledWith('vocabula.ui-language');

    await storeLanguage('en');
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('vocabula.ui-language', 'en');
  });

  it('ignores unsupported or missing values', async () => {
    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue('sv');
    await expect(loadStoredLanguage()).resolves.toBeNull();

    (SecureStore.getItemAsync as jest.Mock).mockResolvedValue(null);
    await expect(loadStoredLanguage()).resolves.toBeNull();
  });
});

describe('deviceLanguage', () => {
  it('maps a French device to fr', () => {
    (getLocales as jest.Mock).mockReturnValue([{ languageCode: 'fr-FR' }]);
    expect(deviceLanguage()).toBe('fr');
  });

  it('falls back to en for any other device language', () => {
    (getLocales as jest.Mock).mockReturnValue([{ languageCode: 'sv' }]);
    expect(deviceLanguage()).toBe('en');
  });

  it('falls back to en when the device locale is unknown', () => {
    (getLocales as jest.Mock).mockReturnValue([]);
    expect(deviceLanguage()).toBe('en');
  });
});

describe('defaultLanguage', () => {
  it('uses the device language when the user picked nothing before sign-in', () => {
    (getLocales as jest.Mock).mockReturnValue([{ languageCode: 'en' }]);
    expect(defaultLanguage()).toBe('en');
  });

  it('the pre-sign-in choice wins over the device language', () => {
    (getLocales as jest.Mock).mockReturnValue([{ languageCode: 'en' }]);
    setPreSigninChoice('fr');
    expect(defaultLanguage()).toBe('fr');
    // Leave the module state clean for the rest of the suite.
    setPreSigninChoice('en');
  });
});

describe('dictionaries', () => {
  it('only ships en and fr', () => {
    expect([...SupportedLanguages]).toEqual(['en', 'fr']);
  });

  it('fr mirrors every en key (and vice versa)', () => {
    const keysOf = (value: unknown, prefix = ''): string[] =>
      typeof value === 'object' && value !== null
        ? Object.entries(value).flatMap(([k, v]) => keysOf(v, `${prefix}${k}.`))
        : [prefix.slice(0, -1)];

    expect(keysOf(fr)).toEqual(keysOf(en));
  });

  it('translations are actually translated, not copied from en', () => {
    expect(fr.home.title).not.toBe(en.home.title);
    expect(fr.settings.languageFrench).toBe('Français');
  });
});

describe('i18next', () => {
  it('interpolates variables in the active language', () => {
    expect(i18next.t('chapter.pill', { lng: 'fr', number: 3 })).toBe('Chapitre 3');
    expect(i18next.t('chapter.pill', { lng: 'en', number: 3 })).toBe('Chapter 3');
  });

  it('falls back to en for a key missing a translation', () => {
    (fr.chapter as unknown as { close: string }).close = '';
    expect(i18next.t('chapter.close', { lng: 'fr' })).toBe('Close');
  });

  it('every learning language has a real translated name in both languages', () => {
    // Regression guard: a wrong key (e.g. settings.learningEn) renders the
    // raw key on screen instead of a name.
    const labelKeys: Record<string, string> = {
      en: 'settings.learningEnglish',
      fr: 'settings.learningFrench',
      es: 'settings.learningSpanish',
      sv: 'settings.learningSwedish',
      it: 'settings.learningItalian',
      // The home sentence uses its own names (French needs articles:
      // "J'apprends l'anglais" vs the Settings row "Anglais").
      homeEn: 'home.learningEn',
      homeFr: 'home.learningFr',
      homeEs: 'home.learningEs',
      homeSv: 'home.learningSv',
      homeIt: 'home.learningIt',
    };
    for (const key of Object.values(labelKeys)) {
      for (const lng of ['en', 'fr'] as const) {
        const translated = i18next.t(key, { lng });
        expect(translated).not.toBe(key);
        expect(translated.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('terms of use translations', () => {
  it('en and fr expose the same tou keys', () => {
    expect(Object.keys(fr.tou).sort()).toEqual(Object.keys(en.tou).sort());
  });

  it('every tou paragraph is translated in both languages', () => {
    for (const key of Object.keys(en.tou)) {
      for (const lng of ['en', 'fr'] as const) {
        const translated = i18next.t(`tou.${key}`, { lng });
        expect(translated).not.toBe(`tou.${key}`);
        expect(translated.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('settings sections translations', () => {
  it('settings.account is translated in both languages', () => {
    for (const lng of ['en', 'fr'] as const) {
      const translated = i18next.t('settings.account', { lng });
      expect(translated).not.toBe('settings.account');
      expect(translated.length).toBeGreaterThan(0);
    }
  });
});

describe('vocabulary page translations', () => {
  it('en and fr expose the same vocabulary keys', () => {
    expect(Object.keys(fr.vocabulary).sort()).toEqual(Object.keys(en.vocabulary).sort());
    expect(fr.home.vocabulary).toBeTruthy();
  });
});
