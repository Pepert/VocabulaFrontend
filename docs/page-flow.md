# Page flow

The app has six routes (Expo Router - each file under `src/app/` is a route):

```mermaid
flowchart TD
    A["index<br/>Sign in — only when there is no session"] -- "session restored" --> B["home<br/>Add resources · Chapters · Vocabulary (only when vocab exists) · Settings · Sign out"]
    B -- "Add resources" --> C["capture<br/>camera or library, 1-10 photos"]
    B -- "Chapters" --> D["chapters<br/>all chapters, back to home"]
    B -- "Vocabulary" --> G["vocabulary<br/>notebook + story-introduced words, back to home"]
    D -- "tap a chapter" --> E["chapter/[number]<br/>one chapter, back to the list"]
    C -- "chapter generated" --> E
    B -- "Settings" --> F["settings<br/>language preference, back to home"]
    B -- "sign out" --> A
```

## Behavior details

- **`index` (sign-in)** is the root route. It immediately redirects to `home`
  when a session exists in the keychain, so sign-in only shows up when there
  is no valid session (first launch, sign-out, or an expired session after a
  failed token refresh).
- **`home`** shows the story status of the active learning language and
  offers the two product actions. When no learning language is chosen yet,
  the actions are replaced by a single "Choose a language" button to
  Settings, since the backend refuses extraction without a choice. API
  tokens are cleared before routing to `index` on session expiry.
- **`capture`** handles the flow in two steps. Picking (camera, one shot at
  a time, or library, up to 10) lands on a review screen: the selection is
  shown as thumbnails that can be removed individually, with "take another
  photo" and "add from library" while below the 10-photo cap. Only the
  "Use these pictures" confirmation starts the upload - extraction and
  generation progress states unchanged, with a back button to home while
  picking or reviewing. On success it redirects to the freshly generated
  chapter page (the last chapter number) - the chapter is never displayed
  on the capture screen itself. After a failed upload the review is
  restored, so the session's picks are not lost.
- **`chapters`** lists every chapter in reading order. Each row opens the
  chapter page; the screen has a back button to home.
- **`vocabulary`** is the review page (`GET /api/knowledge/vocabulary`):
  chapters that introduced words, each section titled "Chapter N - title"
  and listing its words with definitions — green for notebook words
  (extracted), blue for story-introduced ones (ai), same colour coding as
  the chapter page. A search field filters words and definitions across all
  chapters. The home screen shows the Vocabulary button only when this
  endpoint returns at least one word.
- **`chapter/[number]`** shows a single chapter. Its back button returns to
  the chapters list. There is deliberately no "add more material" from here:
  new material is added from home or capture only.
- **`settings`** has two expandable sections: "General" holds the learned
  language (`en`/`fr`/`es`/`sv`, applied server-side via
  `PATCH /api/users/me/learning-language`); "Account" holds the UI
  language (`en`/`fr`, stored on the account via `PATCH /api/users/me`;
  before sign-in, the sign-in page's selector keeps the choice in memory
  and applies it at first sign-in), a "Terms of use" row, and the danger
  zone. Switching the learned language changes which chapters and
  knowledge the app shows; the daily chapter quota is shared across all
  languages.
- The "Terms of use" row opens **`tou`**, a static localized legal page
  (`/tou`, EN/FR paragraphs from `i18n`), with a back button.
- The "Danger zone" in the Account section offers account deletion
  (`DELETE /api/users/me`): a confirmation dialog spells out that the
  account, every language, word and chapter is permanently deleted. The
  backend deletes the Cognito identity before any data, so a failed
  deletion always leaves the account intact. After a successful deletion
  the local session is cleared and the app lands on the sign-in screen.
- **Language resolution**: an account preference always wins; otherwise
  the pre-sign-in choice; otherwise the device language (French devices
  get French, everything else English).

## Future planned flows

- Dotted-underline on unknown vocabulary inside a chapter (from
  `potentiallyNewLanguage`), tap to show the definition.
