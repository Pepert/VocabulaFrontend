import type en from './en';

/** French. Must stay in sync with en.ts (typed against it). */
const fr: typeof en = {
  common: {
    home: 'Accueil',
  },
  signin: {
    tagline: 'Votre histoire, écrite avec les mots que vous apprenez.',
    signin: 'Se connecter',
    signinFailed: 'Échec de la connexion : {{error}}',
    unknownError: 'Erreur inconnue',
  },
  home: {
    title: 'Votre histoire',
    emptyTitle: 'Une histoire vous attend 📖',
    emptyText:
      'Photographiez une page de votre carnet, et le premier chapitre de votre histoire s’écrit tout seul avec les mots que vous apprenez.',
    chapter: 'Chapitre {{count}}',
    oneChapter: 'Un chapitre écrit jusque-là. De nouvelles pages font avancer l’histoire.',
    manyChapters:
      '{{count}} chapitres écrits jusque-là. De nouvelles pages font avancer l’histoire.',
    createChapter: 'Créer un nouveau chapitre',
    chapters: 'Chapitres',
    settings: 'Réglages',
    signOut: 'Se déconnecter',
    loadError: 'Impossible de charger vos chapitres : {{error}}',
    learning: 'J’apprends {{language}}',
    // Names for the home sentence: articles and lowercase, unlike the
    // capitalized labels used in the Settings rows.
    learningEn: 'l’anglais',
    learningFr: 'le français',
    learningEs: 'l’espagnol',
    learningSv: 'le suédois',
    learningIt: 'l’italien',
    vocabulary: 'Vocabulaire',
  },
  onboarding: {
    languageTitle: 'Quelle langue apprenez-vous ?',
    languageText: 'Votre histoire s’écrit dans cette langue, avec les mots que vous photographiez.',
    continue: 'Continuer',
    photosTitle: 'Ajoutez vos premières pages',
    photosText:
      'Photographiez une page de votre carnet ou d’un manuel. Vocabula y extrait le vocabulaire et les règles de grammaire, puis écrit le premier chapitre de votre histoire avec.',
    addPhotos: 'Ajouter des photos',
    genreTitle: 'Quel genre d’histoire voulez-vous ?',
    genreText: 'Vos chapitres sont écrits dans ce genre. Vous pouvez le changer à tout moment dans les Réglages.',
    formatTitle: 'Histoire texte ou BD ?',
    formatText: 'Chaque nouveau chapitre est écrit en texte ou dessiné en bande dessinée. Vous pouvez changer cela à tout moment dans les Réglages.',
  },
  genres: {
    adventure: 'Aventure',
    horror: 'Horreur',
    comedy: 'Comédie',
    romance: 'Romance',
  },
  formats: {
    story: 'Histoire texte',
    comic: 'Bande dessinée',
  },
  vocabulary: {
    title: 'Vocabulaire',
    chapterTitle: 'Chapitre {{number}} - {{title}}',
    searchPlaceholder: 'Rechercher un mot…',
    empty: 'Rien à réviser pour l’instant — ajoutez d’abord une page de cahier.',
    // Sous-section repliée en bas d’un chapitre : mots du cahier extraits
    // pour ce chapitre mais non utilisés dans l’histoire.
    extraToggle_one: 'Voir {{count}} mot de plus du cahier',
    extraToggle_other: 'Voir {{count}} mots de plus du cahier',
  },
  capture: {
    title: 'Ajouter du matériel',
    description:
      'Photographiez une page de votre carnet ; le prochain chapitre de votre histoire utilise ce qu’il y trouve.',
    // Affiché lors de la première visite depuis l parcours d’accueil.
    introTitle: 'Quoi photographier',
    introText:
      'Une page de votre carnet ou d’un manuel, avec une écriture lisible. Les mots et les règles de grammaire qui s’y trouvent nourrissent votre prochain chapitre.',
    takePhoto: 'Prendre une photo',
    takeAnotherPhoto: 'Prendre une autre photo',
    // Short labels: long library wording wraps to two lines on small
    // Android screens, while these mirror the "Prendre une photo" rhythm.
    chooseFromLibrary: 'Choisir une photo',
    addFromLibrary: 'Ajouter des photos',
    // « Créer depuis mon vocabulaire » : écrit le prochain chapitre à
    // partir des mots et de la grammaire déjà enregistrés, sans photo.
    // Affiché verrouillé tant que les minimums (côté serveur) ne sont pas
    // atteints ; un appui ouvre alors la pop-up d’incitation.
    createFromVocabulary: 'Créer depuis mon vocabulaire',
    createFromVocabularyHint:
      'Sans photo — écrit à partir des mots et de la grammaire que vous avez déjà appris.',
    upsellTitle: 'Encore un petit effort',
    upsellBody:
      'Créer un chapitre depuis votre vocabulaire se débloque à {{minVocab}} mots et {{minGrammar}} règles de grammaire. Vous avez {{vocab}} mots et {{grammar}} règles pour l’instant — ajoutez du matériel pour les faire grandir.',
    upsellBodyUnknown:
      'Créer un chapitre depuis votre vocabulaire se débloque lorsque vos mots et règles de grammaire enregistrés atteignent le minimum. Ajoutez d’abord du matériel.',
    upsellOk: 'Compris',
    reviewTitle: 'Vos pages',
    reviewHint: 'Votre prochain chapitre s’écrit à partir de ces pages.',
    photoCount: '{{count}} sur {{max}} photos',
    photosIgnored_one: 'Une photo n’a pas été ajoutée — la limite est de {{max}} photos.',
    photosIgnored_other: '{{count}} photos n’ont pas été ajoutées — la limite est de {{max}} photos.',
    useThese: 'Utiliser ces photos',
    remove: 'Retirer',
    cameraPermission:
      'L’accès à la caméra est nécessaire pour photographier votre matériel. Vous pouvez l’activer dans Réglages → Confidentialité et sécurité → Caméra.',
    preparingOne: 'Préparation de la photo…',
    preparingMany: 'Préparation de {{count}} photos…',
    readingOne: 'Lecture de votre carnet…',
    writing: 'Écriture de votre prochain chapitre…',
    opening: 'Ouverture de votre chapitre…',
    errorTitle: 'Une erreur est survenue',
    tryAgain: 'Réessayer',
  },
  chapters: {
    title: 'Vos chapitres',
    empty:
      'Aucun chapitre pour l’instant. Ajoutez du matériel depuis l’accueil pour écrire le premier.',
  },
  chapter: {
    back: '‹ Chapitres',
    previous: '‹ Chapitre {{number}}',
    next: 'Chapitre {{number}} ›',
    pill: 'Chapitre {{number}}',
    notFound: 'Chapitre {{number}} introuvable.',
    close: 'Fermer',
    noDefinition: 'Aucune définition disponible pour le moment — elle apparaîtra peut-être plus tard.',
    // Pop-up de première visite ; les mots d’exemple s’affichent en couleur.
    introTitle: 'Les mots de votre histoire',
    introText: 'Les mots colorés sont ceux à apprendre :',
    introNotebook: 'vert',
    introAnd: 'vient de votre carnet,',
    introAi: 'bleu',
    introTap: 'est introduit par l’histoire. Touchez un mot coloré pour voir sa définition.',
    introGotIt: 'Compris',
    comicLoading: 'Je dessine ta BD…',
    comicFailed: 'La BD n’a pas pu être dessinée — la transcription ci-dessous contient quand même tes mots.',
  },
  settings: {
    title: 'Réglages',
    general: 'Général',
    account: 'Compte',
    language: 'Langue',
    languageEnglish: 'English',
    languageFrench: 'Français',
    languageHint: 'S’applique à toute l’application, sur tous vos appareils.',
    learningLanguage: 'La langue que j’apprends',
    learningHint: 'Changez quand vous voulez. Chaque langue garde sa propre histoire et ses chapitres.',
    genreLabel: 'Le genre de mon histoire',
    genreHint: 'S’applique à chaque chapitre généré à partir de maintenant. Par défaut : comédie.',
    formatLabel: 'Le format de mes chapitres',
    formatHint: 'Texte ou bande dessinée, pour cette langue. Par défaut : histoire texte.',
    learningEnglish: 'Anglais',
    learningFrench: 'Français',
    learningSpanish: 'Espagnol',
    learningSwedish: 'Suédois',
    learningItalian: 'Italien',
    dangerZone: 'Zone sensible',
    deleteAccount: 'Supprimer mon compte',
    deleteHint: 'Supprime définitivement votre compte, toutes les langues apprises, tous les mots et tous les chapitres. Action irréversible.',
    deleteConfirmTitle: 'Supprimer votre compte ?',
    deleteConfirmBody: 'Votre compte et toutes vos histoires seront définitivement supprimés. Aucune récupération ne sera possible.',
    deleteWorking: 'Suppression…',
    deleteError: 'La suppression a échoué. Rien n’a été supprimé ; réessayez plus tard.',
    cancel: 'Annuler',
    termsOfUse: 'Conditions d’utilisation',
  },
  tou: {
    title: 'Conditions d’utilisation',
    p1: 'Vocabula transforme les pages de votre cahier en petites histoires écrites dans la langue que vous apprenez. En utilisant l’application, vous acceptez ces conditions.',
    p2: 'Votre compte et vos données : les photos que vous envoyez sont traitées par notre fournisseur d’IA pour extraire vocabulaire et grammaire ; les mots extraits, les histoires et les chapitres sont stockés sur nos serveurs afin que votre histoire continue d’un appareil à l’autre. Supprimer votre compte supprime tout cela, définitivement.',
    p3: 'Utilisation acceptable : n’envoyez que des contenus dont vous avez le droit d’usage, et ne tentez pas de perturber le service ou les comptes des autres utilisateurs.',
    p4: 'Le service est fourni tel quel, sans garantie d’aucune sorte. Nous pouvons modifier ces conditions ; la version en vigueur est toujours celle affichée ici.',
    p5: 'Une question ? Écrivez à leo.peronnet@gmail.com.',
  },
};

export default fr;
