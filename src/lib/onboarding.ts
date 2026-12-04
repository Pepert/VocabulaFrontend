import type { CurrentUser } from '../api';

export type RouteAfterSignIn = '/home' | '/onboarding';

/**
 * Where to send the user right after sign-in: an account that has not
 * picked a learning language yet goes through the onboarding flow first.
 * A failed profile fetch (null) falls back to home, which keeps its own
 * loading and error handling.
 */
export function routeAfterSignIn(user: CurrentUser | null): RouteAfterSignIn {
  if (user && user.learningLanguage == null) {
    return '/onboarding';
  }
  return '/home';
}
