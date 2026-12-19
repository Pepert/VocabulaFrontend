# Design charter

Vocabula's visual language, inspired by the friendly learning-app style
(Duolingo et al.): bold rounded shapes, chunky "3D" buttons, generous
whitespace, and one confident accent color.

The **source of truth is [`src/theme.ts`](../src/theme.ts)** - this
document explains the choices; the code holds the values. Screens and
components consume tokens from the theme and never hard-code colors,
sizes or fonts.

## Principles

1. **Friendly, not childish.** Rounded corners and chunky buttons, but
   restrained: two structural colors (green, blue) plus accents.
2. **Reading first.** The chapter page is the product; its text size and
   line height are tuned for reading a learned language, not for density.
3. **Interactive surfaces push in.** Buttons and list rows physically
   depress when pressed (the bottom edge collapses) - feedback everywhere.
4. **Disabled means locked.** Unavailable actions render in the grey
   locked style instead of disappearing.

## Palette

| Token | Hex | Usage |
|---|---|---|
| `green` / `greenEdge` | `#58CC02` / `#43A302` | Primary actions (the "go, learning" color); edge is the button's 3D bottom |
| `blue` / `blueEdge` | `#1CB0F6` / `#1899D6` | Secondary emphasis, links, chevrons, the Chapters action |
| `yellow` | `#FFC800` | Celebration accents (chapter pill) |
| `red` / `redEdge` | `#FF4B4B` / `#E33D3D` | Errors only |
| `text` | `#3C3C3C` | Primary text |
| `textMuted` | `#8F8F8F` | Secondary text |
| `border` | `#E5E5E5` | Card and divider borders |
| `surfaceTint` | `#EFF7E6` | Screen background - soft green tint, white cards float on it |
| `surfaceAlt` | `#F7F7F7` | Grey alternative for subtle separates |
| `lockedBg/Edge/Text` | `#E5E5E5` / `#D6D6D6` / `#AFAFAF` | Disabled buttons |

## Typography

Font: **Nunito** (Google Fonts, via `@expo-google-fonts/nunito`), loaded in
the root layout before any screen renders.

| Style | Weight | Size | Notes |
|---|---|---|---|
| Title (h1) | 900 | 32 | Screen and story titles |
| Heading (h2) | 900 | 22 | Cards, rows |
| Body | 400 | 16 | Regular text |
| Body muted | 400 | 15 | Explanations, metadata |
| Button | 800 | 15 | UPPERCASE, +0.5 letter spacing |
| Reading | 400 | 18, line-height 30 | Chapter content - reading is the feature |

## Shapes and spacing

- Radii: buttons `12`, cards `16`, pills fully rounded.
- Spacing scale: 4 / 8 / 16 / 24 / 32 / 48 (`spacing.*`).
- Buttons: 14 vertical padding, 4-wide bottom border in the edge color;
  while pressed the border collapses (the "push in").
- Cards: white surface, 2-wide `border` outline, on `surfaceAlt`
  backgrounds.

## Components

- `PrimaryButton` (`src/components/PrimaryButton.tsx`) - variants:
  `green` (primary), `blue` (secondary emphasis), `ghost` (outlined,
  for navigation/back), `locked` (disabled), `danger`.
- `Card` - the content surface, also from the same file.
- Settings (`src/app/settings.tsx`) - two expandable section headers,
  "General" (open by default) and "Account", with white option cards; the
  learned language lives in General, the UI language, the terms-of-use
  link and the danger zone in Account. Option rows use a green radio dot
  for the active choice. The sign-in page uses compact pill
  buttons for its EN/FR language selector. The sign-in page follows the
  charter too: tint background, hero (app icon as a rounded badge, title,
  tagline, language pills) on a floating white card, full-width primary
  action below. Home shows the active learned
  language under the title, and replaces the action buttons with a
  single "Choose a language" card-button until one is picked. Home scrolls
  as a whole (ScrollView) with the settings/sign-out footer in normal flow
  below the actions — never absolutely positioned — so large system text
  (Dynamic Type) grows the content instead of overlapping the footer. Once
  at least one chapter exists, the summary card is tappable (chevron › on
  the right, pressed state nudges down) and deep-links to the latest
  chapter `/chapter/[number]`; `latestChapter` in `src/lib/latestChapter.ts`
  picks it by highest chapter number and is unit-tested.
- Capture review (`src/app/capture.tsx` + `src/lib/photoSelection.ts`) -
  a "Your pages" step between picking and uploading: thumbnails with a red
  × badge for removal, a bold "3 of 10 photos" counter, and the standard
  primary/ghost button stack (confirm in green, secondary picks in ghost).
  The selection rules (dedupe by uri, order, 10-photo cap) live in the
  pure `photoSelection` module, tested without rendering the screen.
- "Create from my vocabulary" (`src/app/capture.tsx`, below the photo
  pickers on the pick step) - a back-up path that writes the next chapter
  from the vocabulary and grammar already stored on the profile, no photo
  needed. Adding resources stays the primary flow, so this button sits
  under "Take a photo" / "Choose from library". Until the stored counts
  reach the server-enforced minimums (20 words, 3 grammar rules) it renders
  in the `locked` grey but stays pressable: pressing it opens a fade-in
  modal upsell (white card on a dimmed overlay, same shape as the settings
  delete-confirm modal) showing the live counts ("You have 12/20 words
  and 1/3 rules"). The home entry button reads "Create a new chapter"
  and still leads to this screen.
- New-word spans (`src/lib/chapterSegments.ts` + the reading page) -
  words worth noticing render in colour, no underline (modern flat look),
  and tapping one opens a small definition sheet (word + meaning).
  Blue = vocabulary the story itself introduced; green = notebook
  vocabulary appearing in the story for the first time. Only the first
  occurrence of each word is coloured.
  `splitChapterByNewWords` is the pure helper that splits chapter text
  into renderable segments and carries the selected entry to the sheet.

## Logo

The mark is an **open book in two tones of green** — cover `#43A302`
(`greenEdge`), pages `#58CC02` (`green`) — on the `surfaceTint` `#EFF7E6`
background. Two sparkles carry the product's color code from the chapter
reader: **green bottom-left** = vocabulary from the user's notebook,
**blue top-right** = vocabulary introduced by the story (`#1CB0F6`).

- Master artwork (1254x1254, background baked in): **`assets/branding/logo.png`**
  — the one file to replace to rebrand; a `derive-assets` script regenerates
  everything under `app/` and `store/` from it.
- App assets referenced by `app.json` live in `assets/branding/app/`:
  `icon.png` 1024 full-bleed (iOS/web source of truth), `favicon.png` 48,
  `splash-icon.png` 1024 transparent (wired through the `expo-splash-screen`
  plugin: tint background, `imageWidth` 240, `contain`), and
  `android-icon-{foreground,background,monochrome}.png` for the Android
  adaptive icon (foreground has the glyph inside the 66% safe circle on
  transparent; background is solid `#EFF7E6`, matching `app.json`
  `adaptiveIcon.backgroundColor`; monochrome is single-color `#3C3C3C`).
- Store-listing assets (Play icon 512, feature graphic) live in
  `assets/branding/store/`; Cognito hosted-UI assets in `assets/branding/cognito/`
  (see `docs/cognito-branding.md`).

## Not yet decided (future)

- Dark mode (tokens would need a second palette).
- A mascot or illustrated empty states (needs artwork).
