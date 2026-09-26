import { buildRegionCourse } from '@/data/courses/buildRegionCourse';

export const ALSACE_COURSE = buildRegionCourse({
  id: 'alsace', title: 'Alsace', color: '#2E7D32', p: 'al',
  geoSlide: {
    emoji: '🗺️', title: 'Alsace, où ça ?',
    body: 'Bande nord-sud entre Vosges et Rhin. Les Vosges bloquent la pluie : l\'Alsace est sèche et ensoleillée pour sa latitude. Colmar, Ribeauvillé, la Route des vins.',
    highlight: 'Foehn des Vosges = peu de pluie, raisins sains',
    tip: 'On est à la même latitude que la Champagne, avec un climat plus continental et plus sec.',
  },
  mapCorrectId: 'alsace',
  mapExplanation: 'L\'Alsace est à l\'est, contre l\'Allemagne. Le Rhin marque la frontière.',
  zonesSlide: {
    emoji: '📍', title: 'Bas-Rhin et Haut-Rhin',
    body: 'Le Haut-Rhin (sud, autour de Colmar) concentre beaucoup de Grands Crus.\nLe Bas-Rhin (nord, Strasbourg) est un peu plus frais.\n\nLa Route des vins relie les villages de nord en sud.',
    highlight: '51 Grands Crus alsaciens, souvent un cépage sur l\'étiquette.',
    tip: 'Contrairement à Bordeaux, l\'Alsace affiche le cépage : Riesling, Gewurztraminer…',
  },
  capitalQcm: {
    question: 'Quelle ville est au cœur de la Route des vins et du Haut-Rhin viticole ?',
    choices: [{ id: 'a', label: 'Reims' }, { id: 'b', label: 'Colmar' }, { id: 'c', label: 'Nancy' }, { id: 'd', label: 'Dijon' }],
    correctId: 'b',
    explanation: 'Colmar est la référence du vignoble du Haut-Rhin. Strasbourg est la capitale régionale, un peu à l\'écart des plus grands crus.',
  },
  historySlide: {
    emoji: '⛪', title: 'Une terre d\'empires',
    body: 'L\'Alsace a basculé plusieurs fois entre France et Allemagne. D\'où des flûtes rhénanes, des noms germaniques, et une culture du cépage.\n\nAprès 1918 puis 1945, l\'AOC Alsace (1962) et les Grands Crus (à partir de 1975/1983) structurent le vignoble.',
    highlight: 'Cépage sur l\'étiquette = héritage germanique + clarté pour le consommateur',
    tip: 'Le Gewurztraminer s\'écrit sans tréma en français d\'étiquette souvent « Gewurztraminer ».',
  },
  historySort: [
    { id: 'h1', statement: 'En Alsace, le cépage figure presque toujours sur l\'étiquette.', isTrue: true, explanation: 'VRAI. C\'est une exception française majeure.' },
    { id: 'h2', statement: 'Les Vosges apportent surtout de l\'humidité océanique au vignoble.', isTrue: false, explanation: 'FAUX. Elles font écran : l\'Alsace est relativement sèche.' },
    { id: 'h3', statement: 'Il existe des Grands Crus en Alsace.', isTrue: true, explanation: 'VRAI. 51 lieux-dits en Grand Cru.' },
    { id: 'h4', statement: 'L\'Alsace ne produit que du vin rouge.', isTrue: false, explanation: 'FAUX. C\'est un fief de blancs. Le Pinot Noir existe, en minorité.' },
  ],
  historyFill: {
    instruction: 'Complète.',
    sentence: 'Le massif qui protège l\'Alsace de la pluie s\'appelle les ___.',
    options: ['Alpes', 'Pyrénées', 'Vosges', 'Jura'],
    correctAnswer: 'Vosges',
    explanation: 'Les Vosges créent une ombre pluviométrique.',
  },
  cepagesSlide: {
    emoji: '🍇', title: 'Les nobles et les autres',
    body: '⭐ RIESLING — sec, pétrolé avec l\'âge, roi gastronomique\n⭐ GEWURZTRAMINER — litchi, rose, opulent\n⭐ PINOT GRIS — fumé, poire, plus ample\n⚪ PINOT BLANC / SYLVANER — plus simples, soif\n🔴 PINOT NOIR — unique rouge alsacien majeur',
    highlight: 'Quatre cépages « nobles » souvent en Grand Cru : Riesling, Gewurz, Pinot Gris, Muscat.',
    tip: 'Un Riesling sec de gastronomie n\'a rien à voir avec un Gewurz moelleux d\'apéritif.',
  },
  cepagesPair: {
    instruction: 'Associe cépage et signature aromatique.',
    pairs: [
      { id: 'p1', left: 'Riesling', right: 'Agrumes, pierre, pétrole (âge)' },
      { id: 'p2', left: 'Gewurztraminer', right: 'Litchi, rose, épices' },
      { id: 'p3', left: 'Pinot Gris', right: 'Poire, fumé, volume' },
      { id: 'p4', left: 'Pinot Noir', right: 'Cerise — seul rouge majeur' },
    ],
  },
  cepagesQcm: {
    question: 'Quel cépage alsacien est le plus associé à la garde et à la table « noble » ?',
    choices: [
      { id: 'a', label: 'Sylvaner' },
      { id: 'b', label: 'Riesling' },
      { id: 'c', label: 'Chasselas' },
      { id: 'd', label: 'Cinsault' },
    ],
    correctId: 'b',
    explanation: 'Le Riesling alsacien sec de grand cru peut vieillir des décennies.',
  },
  cepagesSpot: {
    question: 'Quel cépage sent typiquement le litchi et la rose ?',
    cards: [
      { id: 'a', emoji: '🌹', label: 'Gewurztraminer' },
      { id: 'b', emoji: '🍋', label: 'Riesling' },
      { id: 'c', emoji: '🍒', label: 'Pinot Noir' },
      { id: 'd', emoji: '🍏', label: 'Pinot Blanc' },
    ],
    correctId: 'a',
    explanation: 'Le Gewurztraminer est l\'un des blancs les plus aromatiques au monde.',
  },
  appellationSlide: {
    emoji: '🏆', title: 'AOC, Grand Cru, douceurs',
    body: 'Alsace AOC · Alsace Grand Cru (lieu-dit + cépage, règles plus strictes) · Crémant d\'Alsace.\n\nVendanges Tardives et Sélection de Grains Nobles = richesses, sucre et concentration (botrytis possible en SGN).',
    highlight: 'VT et SGN = mentions de richesse, pas des cépages.',
    tip: 'Un Grand Cru n\'est pas forcément sucré. Beaucoup de Riesling GC sont secs.',
  },
  appellationSpot: {
    question: 'Que désigne « Sélection de Grains Nobles » ?',
    cards: [
      { id: 'a', emoji: '🏅', label: 'Un classement de châteaux 1855' },
      { id: 'b', emoji: '🍯', label: 'Une mention de raisins très concentrés (souvent botrytis)' },
      { id: 'c', emoji: '🫧', label: 'Un crémant extra-brut' },
      { id: 'd', emoji: '🔴', label: 'Un Pinot Noir de garde' },
    ],
    correctId: 'b',
    explanation: 'SGN = tries de grains nobles, vins rares et concentrés.',
  },
  appellationLabel: {
    instruction: 'Replace les mentions alsaciennes.',
    items: [
      { number: 1, correctLabel: 'Alsace Grand Cru', hint: 'Lieu-dit + cépage, rendement limité' },
      { number: 2, correctLabel: 'Vendanges Tardives', hint: 'Raisins surmûris, richesse' },
      { number: 3, correctLabel: 'Crémant d\'Alsace', hint: 'Bulles, méthode traditionnelle' },
      { number: 4, correctLabel: 'Alsace AOC', hint: 'Niveau régional, cépage souvent nommé' },
    ],
    options: ['Alsace Grand Cru', 'Vendanges Tardives', 'Crémant d\'Alsace', 'Alsace AOC', 'Premier Cru 1855', 'DOCG'],
  },
  appellationQcm: {
    question: 'Combien de Grands Crus en Alsace (ordre de grandeur officiel actuel) ?',
    choices: [{ id: 'a', label: '10' }, { id: 'b', label: '33' }, { id: 'c', label: '51' }, { id: 'd', label: '200' }],
    correctId: 'c',
    explanation: '51 Grands Crus. (La Bourgogne a 33 Grands Crus — ne pas confondre.)',
  },
  maisonsSlide: {
    emoji: '🏰', title: 'Maisons & domaines',
    body: '1. TRIMBACH — style sec, Clos Ste Hune (Riesling mythique)\n2. HUGEL — historique Riquewihr, VT/SGN\n3. ZIND-HUMBRECHT — biodynamie, riches et terroir',
    highlight: 'Le débat alsacien : sec gastronomique vs générosité aromatique.',
    tip: 'Clos Sainte Hune (Trimbach) est un lieu-dit, pas un Grand Cru administratif à lui seul dans toutes les listes — c\'est une icône de domaine.',
  },
  maisonsPair: {
    instruction: 'Associe.',
    pairs: [
      { id: 'm1', left: 'Trimbach', right: 'Riesling très sec, Clos Ste Hune' },
      { id: 'm2', left: 'Hugel', right: 'Maison historique de Riquewihr' },
      { id: 'm3', left: 'Zind-Humbrecht', right: 'Biodynamie, vins amples' },
    ],
  },
  maisonsQcm: {
    question: 'Le Clos Sainte Hune est surtout célèbre pour…',
    choices: [
      { id: 'a', label: 'Un Pinot Noir de Nuits' },
      { id: 'b', label: 'Un Riesling de garde du domaine Trimbach' },
      { id: 'c', label: 'Un Champagne millésimé' },
      { id: 'd', label: 'Un Madiran tannique' },
    ],
    correctId: 'b',
    explanation: 'Icône du Riesling alsacien sec de très longue garde.',
  },
  testQcm1: {
    question: 'Pourquoi l\'Alsace est-elle plus sèche qu\'on ne le croit à l\'est ?',
    choices: [
      { id: 'a', label: 'Parce qu\'elle est en bord de mer' },
      { id: 'b', label: 'Parce que les Vosges bloquent une partie des pluies' },
      { id: 'c', label: 'Parce qu\'on n\'a pas le droit d\'irriguer ailleurs' },
      { id: 'd', label: 'Parce que le Riesling attire le soleil' },
    ],
    correctId: 'b',
    explanation: 'Ombre pluviométrique des Vosges.',
  },
  testSort: [
    { id: 't1', statement: 'Le Gewurztraminer est un cépage peu aromatique, plutôt neutre.', isTrue: false, explanation: 'FAUX. C\'est l\'inverse : litchi, rose, épices.' },
    { id: 't2', statement: 'Le Crémant d\'Alsace utilise la méthode traditionnelle.', isTrue: true, explanation: 'VRAI. Prise de mousse en bouteille.' },
    { id: 't3', statement: 'Un Grand Cru alsacien est forcément moelleux.', isTrue: false, explanation: 'FAUX. Beaucoup de GC sont secs, surtout en Riesling.' },
    { id: 't4', statement: 'Le Pinot Noir est le principal cépage rouge d\'Alsace.', isTrue: true, explanation: 'VRAI.' },
    { id: 't5', statement: 'VT signifie Vendanges Tardives.', isTrue: true, explanation: 'VRAI.' },
  ],
  testQcm2: {
    question: 'Quel cépage développe souvent une note de pétrole en vieillissant ?',
    choices: [
      { id: 'a', label: 'Gewurztraminer' },
      { id: 'b', label: 'Riesling' },
      { id: 'c', label: 'Muscat' },
      { id: 'd', label: 'Aligoté' },
    ],
    correctId: 'b',
    explanation: 'Le pétrole / kerosene du Riesling de garde est un marqueur classique (et recherché par beaucoup d\'amateurs).',
  },
});
