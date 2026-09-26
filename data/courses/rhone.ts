import { buildRegionCourse } from '@/data/courses/buildRegionCourse';

export const RHONE_COURSE = buildRegionCourse({
  id: 'rhone', title: 'Vallée du Rhône', color: '#C44B00', p: 'rh',
  geoSlide: {
    emoji: '🗺️', title: 'Un fleuve, deux vignobles',
    body: 'Du nord (Vienne, Ampuis) au sud (Avignon). Le Rhône Nord est étroit, en coteaux granitiques. Le Rhône Sud s\'élargit en galets et garrigue, climat méditerranéen.',
    highlight: 'Nord = Syrah · Sud = Grenache (et assemblage)',
    tip: 'Condrieu (Viognier) est au nord. Châteauneuf-du-Pape est au sud.',
  },
  mapCorrectId: 'rhone',
  mapExplanation: 'La vallée du Rhône descend de Lyon vers la Méditerranée, à l\'est du Massif central.',
  zonesSlide: {
    emoji: '📍', title: 'Nord vs Sud',
    body: 'NORD : Côte-Rôtie, Condrieu, Saint-Joseph, Hermitage, Cornas, Crozes-Hermitage.\nSUD : Côtes du Rhône, Gigondas, Vacqueyras, Tavel, Châteauneuf-du-Pape.',
    highlight: 'L\'Hermitage est une colline. Châteauneuf est un plateau de galets.',
    tip: 'Tavel est une AOC de rosés de gastronomie, pas un simple rosé de piscine.',
  },
  capitalQcm: {
    question: 'Châteauneuf-du-Pape se situe…',
    choices: [
      { id: 'a', label: 'Dans le Rhône Nord, à côté de Côte-Rôtie' },
      { id: 'b', label: 'Dans le Rhône Sud, près d\'Avignon' },
      { id: 'c', label: 'En Médoc' },
      { id: 'd', label: 'En Alsace' },
    ],
    correctId: 'b',
    explanation: 'Au sud, papes d\'Avignon, galets roulés, Grenache.',
  },
  historySlide: {
    emoji: '⛪', title: 'Papes, côte rôtie, AOC',
    body: 'Les papes à Avignon (XIVe) ont poussé le vignoble du Comtat. Côte-Rôtie = « côte rôtie » au soleil. L\'Hermitage est une colline mythique depuis les siècles.\n\nChâteauneuf a été pionnier des règles AOC (années 1930).',
    highlight: 'Jusqu\'à 13 cépages autorisés à Châteauneuf-du-Pape.',
    tip: 'Beaucoup de CDP sont surtout Grenache, Syrah, Mourvèdre (GSM).',
  },
  historySort: [
    { id: 'h1', statement: 'La Syrah est le cépage rouge du Rhône Nord.', isTrue: true, explanation: 'VRAI. Côte-Rôtie, Hermitage, Cornas = Syrah (Côte-Rôtie peut co-fermentér un peu de Viognier).' },
    { id: 'h2', statement: 'Condrieu est une AOC de Syrah tannique.', isTrue: false, explanation: 'FAUX. Condrieu = Viognier blanc.' },
    { id: 'h3', statement: 'Châteauneuf-du-Pape peut assembler jusqu\'à 13 cépages.', isTrue: true, explanation: 'VRAI.' },
    { id: 'h4', statement: 'Tavel est une AOC de vins blancs liquoreux.', isTrue: false, explanation: 'FAUX. Tavel = rosés.' },
  ],
  historyFill: {
    instruction: 'Complète.',
    sentence: 'Le cépage blanc mythique de Condrieu est le ___.',
    options: ['Chardonnay', 'Viognier', 'Riesling', 'Chenin'],
    correctAnswer: 'Viognier',
    explanation: 'Abricot, violette, gras. AOC Condrieu (et Château-Grillet tout proche).',
  },
  cepagesSlide: {
    emoji: '🍇', title: 'Syrah, Grenache, Mourvèdre',
    body: '🔴 SYRAH — poivre, violette, bacon, nord\n🔴 GRENACHE — alcool, cerise, garrigue, sud\n🔴 MOURVÈDRE — structure, cuir, Bandol aussi\n⚪ VIOGNIER, MARSANNE, ROUSSANNE — blancs du nord et du sud',
    highlight: 'GSM = Grenache + Syrah + Mourvèdre, formule du sud.',
    tip: 'En Côte-Rôtie, un peu de Viognier peut être co-fermenté avec la Syrah.',
  },
  cepagesPair: {
    instruction: 'Associe.',
    pairs: [
      { id: 'p1', left: 'Côte-Rôtie / Hermitage', right: 'Syrah' },
      { id: 'p2', left: 'Condrieu', right: 'Viognier' },
      { id: 'p3', left: 'Châteauneuf-du-Pape', right: 'Grenache en chef d\'orchestre' },
      { id: 'p4', left: 'Tavel', right: 'Rosé de gastronomie' },
    ],
  },
  cepagesQcm: {
    question: 'Quel cépage donne poivre noir et violette dans le nord ?',
    choices: [
      { id: 'a', label: 'Grenache' },
      { id: 'b', label: 'Syrah' },
      { id: 'c', label: 'Melon' },
      { id: 'd', label: 'Pinot Gris' },
    ],
    correctId: 'b',
    explanation: 'La Syrah septentrionale est un des plus grands cépages de France.',
  },
  cepagesSpot: {
    question: 'Quel cépage est la colonne vertébrale du Châteauneuf moderne ?',
    cards: [
      { id: 'a', emoji: '🍒', label: 'Grenache' },
      { id: 'b', emoji: '🍋', label: 'Chardonnay' },
      { id: 'c', emoji: '🍏', label: 'Chenin' },
      { id: 'd', emoji: '🌸', label: 'Gewurztraminer' },
    ],
    correctId: 'a',
    explanation: 'Le Grenache aime la chaleur et les galets. Syrah et Mourvèdre l\'épaulent.',
  },
  appellationSlide: {
    emoji: '🏆', title: 'Lire le Rhône',
    body: 'Côtes du Rhône (régional) < villages < crus (Gigondas, Vacqueyras, CDP, etc.).\nAu nord, presque chaque cru = une identité de colline.\nCrozes-Hermitage est plus vaste et plus accessible que l\'Hermitage.',
    highlight: 'Hermitage ≠ Crozes-Hermitage (voisin plus large).',
    tip: 'Cornas = Syrah 100 %, souvent le plus austère du nord.',
  },
  appellationSpot: {
    question: 'Quelle AOC est un cru du sud, souvent comparé à un « petit Châteauneuf » ?',
    cards: [
      { id: 'a', emoji: '🏰', label: 'Gigondas' },
      { id: 'b', emoji: '🫧', label: 'Champagne' },
      { id: 'c', emoji: '🦪', label: 'Muscadet' },
      { id: 'd', emoji: '🧀', label: 'Château-Chalon' },
    ],
    correctId: 'a',
    explanation: 'Gigondas (et Vacqueyras) : Grenache de Dentelles de Montmirail.',
  },
  appellationLabel: {
    instruction: 'Nord ou sud, place les crus.',
    items: [
      { number: 1, correctLabel: 'Côte-Rôtie', hint: 'Nord — Syrah, Ampuis' },
      { number: 2, correctLabel: 'Hermitage', hint: 'Nord — colline de Tain' },
      { number: 3, correctLabel: 'Châteauneuf-du-Pape', hint: 'Sud — galets, papes' },
      { number: 4, correctLabel: 'Gigondas', hint: 'Sud — Dentelles de Montmirail' },
    ],
    options: ['Côte-Rôtie', 'Hermitage', 'Châteauneuf-du-Pape', 'Gigondas', 'Pauillac', 'Barolo'],
  },
  appellationQcm: {
    question: 'Château-Grillet est…',
    choices: [
      { id: 'a', label: 'Un Médoc classé 1855' },
      { id: 'b', label: 'Une minuscule AOC de Viognier dans le nord' },
      { id: 'c', label: 'Un cru de Beaujolais' },
      { id: 'd', label: 'Un porto vintage' },
    ],
    correctId: 'b',
    explanation: 'AOC monopole historique, Viognier, voisine de Condrieu.',
  },
  maisonsSlide: {
    emoji: '🏰', title: 'Maisons du Rhône',
    body: '1. E. GUIGAL — Côte-Rôtie (La Landonne, La Mouline, La Turque)\n2. M. CHAPOUTIER — Hermitage, biodynamie, étiquettes braille\n3. BEAUCASTEL (Perrin) — Châteauneuf, les 13 cépages',
    highlight: 'Les « LaLaLa » de Guigal ont hissé Côte-Rôtie au sommet mondial.',
    tip: 'Chapoutier écrit en braille sur beaucoup d\'étiquettes.',
  },
  maisonsPair: {
    instruction: 'Associe.',
    pairs: [
      { id: 'm1', left: 'Guigal', right: 'Côte-Rôtie — La Mouline, La Landonne' },
      { id: 'm2', left: 'Chapoutier', right: 'Hermitage — biodynamie, braille' },
      { id: 'm3', left: 'Beaucastel', right: 'Châteauneuf — 13 cépages' },
    ],
  },
  maisonsQcm: {
    question: 'Les cuvées La Landonne, La Mouline, La Turque sont liées à…',
    choices: [
      { id: 'a', label: 'Krug en Champagne' },
      { id: 'b', label: 'Guigal en Côte-Rôtie' },
      { id: 'c', label: 'Trimbach en Alsace' },
      { id: 'd', label: 'Pétrus à Pomerol' },
    ],
    correctId: 'b',
    explanation: 'Trio mythique de Côte-Rôtie chez Guigal.',
  },
  testQcm1: {
    question: 'Le duo climatique du Rhône, c\'est…',
    choices: [
      { id: 'a', label: 'Nord continental granitique / sud méditerranéen' },
      { id: 'b', label: 'Nord océanique / sud arctique' },
      { id: 'c', label: 'Tout le monde en climat champenois' },
      { id: 'd', label: 'Uniquement des marais drainés par les Hollandais' },
    ],
    correctId: 'a',
    explanation: 'C\'est LA clé pour comprendre Syrah vs Grenache.',
  },
  testSort: [
    { id: 't1', statement: 'Cornas est une AOC de Syrah dans le Rhône Nord.', isTrue: true, explanation: 'VRAI.' },
    { id: 't2', statement: 'Le Viognier est le cépage de Condrieu.', isTrue: true, explanation: 'VRAI.' },
    { id: 't3', statement: 'Gigondas est dans le Médoc.', isTrue: false, explanation: 'FAUX. Rhône Sud.' },
    { id: 't4', statement: 'Crozes-Hermitage est plus vaste que l\'Hermitage.', isTrue: true, explanation: 'VRAI. L\'Hermitage est une petite colline.' },
    { id: 't5', statement: 'Le Grenache déteste la chaleur.', isTrue: false, explanation: 'FAUX. Il aime le soleil du sud.' },
  ],
  testQcm2: {
    question: 'GSM signifie…',
    choices: [
      { id: 'a', label: 'Gamay Sauvignon Melon' },
      { id: 'b', label: 'Grenache Syrah Mourvèdre' },
      { id: 'c', label: 'Grand Sauternes Moelleux' },
      { id: 'd', label: 'Gewurz Sylvaner Muscat' },
    ],
    correctId: 'b',
    explanation: 'Trio classique du Rhône Sud (et du Languedoc, et d\'Australie).',
  },
});
