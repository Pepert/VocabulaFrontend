import { resolveSignInLanguage } from '../lib/signInLanguage';

describe('resolveSignInLanguage', () => {
  it('lets an existing account language win over the sign-in picker (the reported bug)', () => {
    // Account created in French, sign-in screen left on English.
    expect(resolveSignInLanguage({ language: 'fr' }, 'en', 'en')).toEqual({
      uiLanguage: 'fr',
      persistChoice: null,
    });
  });

  it('persists the picker choice only for new accounts without a language', () => {
    expect(resolveSignInLanguage({ language: null }, 'en', 'en')).toEqual({
      uiLanguage: 'en',
      persistChoice: 'en',
    });
    expect(resolveSignInLanguage({ language: undefined }, 'fr', 'fr')).toEqual({
      uiLanguage: 'fr',
      persistChoice: 'fr',
    });
  });

  it('keeps the account language when no picker choice was made', () => {
    expect(resolveSignInLanguage({ language: 'en' }, null, 'en')).toEqual({
      uiLanguage: 'en',
      persistChoice: null,
    });
  });

  it('persists the current UI language as default when no picker choice was made', () => {
    // French device, sign-in picker untouched: the backend must learn 'fr'
    // so definitions are not generated in English.
    expect(resolveSignInLanguage({ language: null }, null, 'fr')).toEqual({
      uiLanguage: null,
      persistChoice: 'fr',
    });
  });

  it('never persists or applies anything when the profile fetch failed', () => {
    // user === null means getUser() failed: the account may well have a
    // language, so the picker choice must not overwrite it.
    expect(resolveSignInLanguage(null, 'en', 'en')).toEqual({
      uiLanguage: null,
      persistChoice: null,
    });
  });
});
