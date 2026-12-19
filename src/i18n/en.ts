/** English — source of truth for the translation keys. */
const en = {
  common: {
    home: 'Home',
  },
  signin: {
    tagline: 'Your story, written with the words you are learning.',
    signin: 'Sign in',
    signinFailed: 'Sign-in failed: {{error}}',
    unknownError: 'Unknown error',
  },
  home: {
    title: 'Your story',
    emptyTitle: 'A story awaits 📖',
    emptyText:
      'Photograph a page of your notebook, and the first chapter of your story writes itself with the words you are learning.',
    chapter: 'Chapter {{count}}',
    oneChapter: 'One chapter written so far. New pages keep the story going.',
    manyChapters: '{{count}} chapters written so far. New pages keep the story going.',
    createChapter: 'Create a new chapter',
    chapters: 'Chapters',
    settings: 'Settings',
    signOut: 'Sign out',
    loadError: 'Could not load your chapters: {{error}}',
    learning: 'Learning {{language}}',
    // Names for the home sentence; French needs articles and lowercase,
    // which would look wrong in the Settings rows.
    learningEn: 'English',
    learningFr: 'French',
    learningEs: 'Spanish',
    learningSv: 'Swedish',
    learningIt: 'Italian',
    vocabulary: 'Vocabulary',
  },
  onboarding: {
    languageTitle: 'Which language are you learning?',
    languageText: 'Your story is written in this language, with the words you photograph.',
    continue: 'Continue',
    photosTitle: 'Add your first pages',
    photosText:
      'Photograph a page of your notebook or a textbook. Vocabula extracts the vocabulary and grammar rules it finds, then writes the first chapter of your story with them.',
    addPhotos: 'Add photos',
    genreTitle: 'What kind of story do you want?',
    genreText: 'Your chapters are written in this genre. You can change it anytime in Settings.',
    formatTitle: 'Story or comic?',
    formatText: 'Each new chapter is written as a text story or drawn as a comic strip. You can change this anytime in Settings.',
  },
  genres: {
    adventure: 'Adventure',
    horror: 'Horror',
    comedy: 'Comedy',
    romance: 'Romance',
  },
  formats: {
    story: 'Text story',
    comic: 'Comic strip',
  },
  vocabulary: {
    title: 'Vocabulary',
    chapterTitle: 'Chapter {{number}} - {{title}}',
    searchPlaceholder: 'Search a word…',
    empty: 'Nothing to review yet — add a notebook page first.',
    // Folded subsection at the bottom of a chapter section: notebook words
    // extracted for that chapter but not used in the story.
    extraToggle_one: 'Show {{count}} more word from your notebook',
    extraToggle_other: 'Show {{count}} more words from your notebook',
  },
  capture: {
    title: 'Add learning material',
    description:
      'Photograph a notebook page; the next chapter of your story uses what it finds.',
    // Shown on the first visit coming from the onboarding flow.
    introTitle: 'What to photograph',
    introText:
      'A page of your notebook or a textbook, with readable writing. The words and grammar rules found on it feed your next chapter.',
    takePhoto: 'Take a photo',
    takeAnotherPhoto: 'Take another photo',
    chooseFromLibrary: 'Choose from library',
    addFromLibrary: 'Add from library',
    // "Create from my vocabulary": writes the next chapter from the words
    // and grammar already stored on the profile, no photo needed. Shown
    // locked until the stored counts reach the server-enforced minimums;
    // pressing it while locked opens the upsell popup.
    createFromVocabulary: 'Create from my vocabulary',
    createFromVocabularyHint:
      'No photo needed — written from the words and grammar you have already learned.',
    upsellTitle: 'Almost there',
    upsellBody:
      'Creating a chapter from your vocabulary unlocks at {{minVocab}} words and {{minGrammar}} grammar rules. You have {{vocab}} words and {{grammar}} rules so far — add learning material to grow them.',
    upsellBodyUnknown:
      'Creating a chapter from your vocabulary unlocks once your stored words and grammar rules reach the minimum. Add learning material first.',
    upsellOk: 'Got it',
    reviewTitle: 'Your pages',
    reviewHint: 'Your next chapter is written from these pages.',
    photoCount: '{{count}} of {{max}} photos',
    photosIgnored_one: 'One photo was not added — the limit is {{max}} photos.',
    photosIgnored_other: '{{count}} photos were not added — the limit is {{max}} photos.',
    useThese: 'Use these pictures',
    remove: 'Remove',
    cameraPermission:
      'Camera access is needed to photograph your material. You can enable it in Settings → Privacy & Security → Camera.',
    preparingOne: 'Preparing photo…',
    preparingMany: 'Preparing {{count}} photos…',
    readingOne: 'Reading your notebook…',
    writing: 'Writing your next chapter…',
    opening: 'Opening your chapter…',
    errorTitle: 'Something went wrong',
    tryAgain: 'Try again',
  },
  chapters: {
    title: 'Your chapters',
    empty: 'No chapters yet. Add learning material from home to write your first one.',
  },
  chapter: {
    back: '‹ Chapters',
    previous: '‹ Chapter {{number}}',
    next: 'Chapter {{number}} ›',
    pill: 'Chapter {{number}}',
    notFound: 'Chapter {{number}} not found.',
    close: 'Close',
    noDefinition: 'No definition available yet — it may appear in a future chapter.',
    // First-visit popup; the colored sample words render in their color.
    introTitle: 'The words in your story',
    introText: 'Colored words are the ones to learn:',
    introNotebook: 'green',
    introAnd: 'comes from your notebook,',
    introAi: 'blue',
    introTap: 'is introduced by the story. Tap any colored word for its definition.',
    introGotIt: 'Got it',
    comicLoading: 'Drawing your comic strip…',
    comicFailed: 'The comic could not be drawn — the transcript below still has your words.',
  },
  settings: {
    title: 'Settings',
    general: 'General',
    account: 'Account',
    language: 'Language',
    languageEnglish: 'English',
    languageFrench: 'Français',
    languageHint: 'Applies to the whole app, on all your devices.',
    learningLanguage: 'The language I am learning',
    learningHint: 'Switch anytime. Each language keeps its own story and chapters.',
    genreLabel: 'My story genre',
    genreHint: 'Applies to every chapter generated from now on. Default: comedy.',
    formatLabel: 'My chapter format',
    formatHint: 'Text story or comic strip, for this language. Default: text story.',
    learningEnglish: 'English',
    learningFrench: 'French',
    learningSpanish: 'Spanish',
    learningSwedish: 'Swedish',
    learningItalian: 'Italian',
    dangerZone: 'Danger zone',
    deleteAccount: 'Delete my account',
    deleteHint: 'Permanently deletes your account, every learned language, every word and every chapter. This cannot be undone.',
    deleteConfirmTitle: 'Delete your account?',
    deleteConfirmBody: 'Your account and all your stories will be permanently deleted. There is no way to recover them.',
    deleteWorking: 'Deleting…',
    deleteError: 'Deletion failed. Nothing has been deleted; try again later.',
    cancel: 'Cancel',
    termsOfUse: 'Terms of use',
  },
  tou: {
    title: 'Terms of use',
    p1: 'Vocabula turns the pages of your notebook into short stories written in the language you are learning. By using the app you agree to these terms.',
    p2: 'Your account and your data: the photos you upload are processed by our AI provider to extract vocabulary and grammar, and the extracted words, stories and chapters are stored on our servers so your story can continue across devices. Deleting your account deletes all of it, permanently.',
    p3: 'Acceptable use: upload only material you have the right to use, and do not try to disrupt the service or other users’ accounts.',
    p4: 'The service is provided as is, without warranty of any kind. We may change these terms; the current version is always the one shown here.',
    p5: 'Questions? Write to leo.peronnet@gmail.com.',
  },
};

export default en;
