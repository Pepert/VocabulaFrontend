import * as SecureStore from 'expo-secure-store';

/**
 * Local flag remembering that the user has seen the green/blue word
 * explanation on a chapter page. Device-local like the UI-language hint:
 * reinstalling the app shows the popup once more, which is harmless.
 */
const SeenKey = 'vocabula.has-seen-word-colors';

export async function hasSeenWordColorsIntro(): Promise<boolean> {
  return (await SecureStore.getItemAsync(SeenKey)) === 'yes';
}

export async function markWordColorsIntroSeen(): Promise<void> {
  await SecureStore.setItemAsync(SeenKey, 'yes');
}
