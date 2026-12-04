import * as SecureStore from 'expo-secure-store';
import { routeAfterSignIn } from '../lib/onboarding';
import { hasSeenWordColorsIntro, markWordColorsIntroSeen } from '../lib/wordColorsIntro';
import type { CurrentUser } from '../api';

jest.mock('expo-secure-store', () => ({
  __esModule: true,
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
}));

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  (SecureStore.setItemAsync as jest.Mock).mockImplementation(
    async (key: string, value: string) => void store.set(key, value)
  );
  (SecureStore.getItemAsync as jest.Mock).mockImplementation(
    async (key: string) => store.get(key) ?? null
  );
});

describe('routeAfterSignIn', () => {
  const user = (learningLanguage?: CurrentUser['learningLanguage']): CurrentUser => ({
    userId: 'u1',
    learningLanguage,
  });

  it('sends accounts without a learning language to onboarding', () => {
    expect(routeAfterSignIn(user(null))).toBe('/onboarding');
    expect(routeAfterSignIn(user(undefined))).toBe('/onboarding');
  });

  it('sends accounts with a learning language straight home', () => {
    expect(routeAfterSignIn(user('en'))).toBe('/home');
    expect(routeAfterSignIn(user('sv'))).toBe('/home');
  });

  it('falls back to home when the profile fetch failed', () => {
    expect(routeAfterSignIn(null)).toBe('/home');
  });
});

describe('word colors intro flag', () => {
  it('is unseen until marked, then seen', async () => {
    await expect(hasSeenWordColorsIntro()).resolves.toBe(false);

    await markWordColorsIntroSeen();

    await expect(hasSeenWordColorsIntro()).resolves.toBe(true);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith('vocabula.has-seen-word-colors', 'yes');
  });

  it('treats any other stored value as unseen', async () => {
    store.set('vocabula.has-seen-word-colors', 'no');
    await expect(hasSeenWordColorsIntro()).resolves.toBe(false);
  });
});
