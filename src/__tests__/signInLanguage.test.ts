import { resolveSignInLanguage } from '../lib/signInLanguage';

describe('resolveSignInLanguage', () => {
  it('lets an existing account language win over the sign-in picker (the reported bug)', () => {
    // Account created in French, sign-in screen left on English.
    expect(resolveSignInLanguage({ language: 'fr' }, 'en')).toEqual({
      uiLanguage: 'fr',
      persistChoice: null,
    });
  });

  it('persists the picker choice only for new accounts without a language', () => {
    expect(resolveSignInLanguage({ language: null }, 'en')).toEqual({
      uiLanguage: 'en',
      persistChoice: 'en',
    });
    expect(resolveSignInLanguage({ language: undefined }, 'fr')).toEqual({
      uiLanguage: 'fr',
      persistChoice: 'fr',
    });
  });

  it('keeps the account language when no picker choice was made', () => {
    expect(resolveSignInLanguage({ language: 'en' }, null)).toEqual({
      uiLanguage: 'en',
      persistChoice: null,
    });
  });

  it('changes nothing when the account has no language and no choice was made', () => {
    expect(resolveSignInLanguage({ language: null }, null)).toEqual({
      uiLanguage: null,
      persistChoice: null,
    });
  });

  it('never persists or applies anything when the profile fetch failed', () => {
    // user === null means getUser() failed: the account may well have a
    // language, so the picker choice must not overwrite it.
    expect(resolveSignInLanguage(null, 'en')).toEqual({
      uiLanguage: null,
      persistChoice: null,
    });
  });
});
