import { buildRegionCourse } from '@/data/courses/buildRegionCourse';

export const CHAMPAGNE_COURSE = buildRegionCourse({
  id: 'champagne', title: 'Champagne', color: '#B8960C', p: 'ch',
  geoSlide: {
    emoji: '🗺️', title: 'Champagne, où ça ?',
    body: 'Au nord-est de la France, autour de Reims et Épernay. C\'est l\'un des vignobles les plus septentrionaux du pays : climat frais, acidité naturelle, bulles possibles.',
    highlight: 'Reims + Épernay = les deux capitales',
    tip: 'Plus au nord, la vigne mûrit trop peu pour des rouges tranquilles puissants — parfait pour la base de Champagne.',
  },
  mapCorrectId: 'champagne',
  mapExplanation: 'La Champagne viticole est au nord-est, au-dessus de la Bourgogne. Reims est célèbre pour sa cathédrale et ses caves.',
  zonesSlide: {
    emoji: '📍', title: 'Quatre zones clés',
    body: '1️⃣ MONTAGNE DE REIMS — Pinot Noir\n2️⃣ VALLÉE DE LA MARNE — Meunier\n3️⃣ CÔTE DES BLANCS — Chardonnay (blanc de blancs)\n4️⃣ CÔTE DES BAR (Aube) — Pinot Noir plus sud',
    highlight: 'Trois cépages, quatre terroirs, un vin d\'assemblage.',
    tip: 'Un blanc de blancs = 100 % Chardonnay. Un blanc de noirs = Pinot Noir et/ou Meunier.',
  },
  capitalQcm: {
    question: 'Quelle ville abrite de nombreuses grandes maisons et une cathédrale du sacre ?',
    choices: [{ id: 'a', label: 'Dijon' }, { id: 'b', label: 'Reims' }, { id: 'c', label: 'Beaune' }, { id: 'd', label: 'Colmar' }],
    correctId: 'b',
    explanation: 'Reims. Épernay, sur l\'avenue de Champagne, est l\'autre pôle des maisons.',
  },
  historySlide: {
    emoji: '🍾', title: 'Méthode traditionnelle',
    body: 'Le vin de base est vinifié tranquille, assemblé (souvent plusieurs années et crus), puis tiré avec liqueur de tirage. La prise de mousse a lieu en bouteille.\n\nRemuage, dégorgement, liqueur d\'expédition (dosage) : extra-brut, brut, demi-sec…',
    highlight: 'Les bulles naissent d\'une 2e fermentation EN BOUTEILLE.',
    tip: 'Dom Pérignon a amélioré des pratiques ; il n\'a pas « inventé » la bulle à lui seul.',
  },
  historySort: [
    { id: 'h1', statement: 'Le Champagne brut ne contient aucun sucre résiduel.', isTrue: false, explanation: 'FAUX. Le brut autorise un dosage (jusqu\'à 12 g/L). Extra-brut et brut nature sont plus secs.' },
    { id: 'h2', statement: 'La prise de mousse se fait en bouteille dans la méthode traditionnelle.', isTrue: true, explanation: 'VRAI. C\'est la signature champenoise (et des crémants).' },
    { id: 'h3', statement: 'Un Champagne non millésimé est forcément de mauvaise qualité.', isTrue: false, explanation: 'FAUX. Le NV est l\'art de l\'assemblage des maisons, leur style année après année.' },
    { id: 'h4', statement: 'Le Meunier est l\'un des trois cépages principaux.', isTrue: true, explanation: 'VRAI. Avec Pinot Noir et Chardonnay.' },
  ],
  historyFill: {
    instruction: 'Complète.',
    sentence: 'La seconde fermentation en bouteille s\'appelle la ___.',
    options: ['chaptalisation', 'prise de mousse', 'macération', 'floraison'],
    correctAnswer: 'prise de mousse',
    explanation: 'C\'est elle qui crée CO₂ et fines bulles.',
  },
  cepagesSlide: {
    emoji: '🍇', title: 'Noir, blanc, Meunier',
    body: '🔴 PINOT NOIR — structure, fruits rouges, Montagne de Reims / Aube\n⚫ MEUNIER — souplesse, fruit, Vallée de la Marne\n⚪ CHARDONNAY — finesse, Côte des Blancs',
    highlight: 'On peut faire un blanc avec des raisins noirs : pressurage rapide.',
    tip: 'Blanc de noirs = robe or, parfois plus de corps.',
  },
  cepagesPair: {
    instruction: 'Associe cépage et zone / rôle.',
    pairs: [
      { id: 'p1', left: 'Chardonnay', right: 'Côte des Blancs — finesse' },
      { id: 'p2', left: 'Pinot Noir', right: 'Montagne de Reims — structure' },
      { id: 'p3', left: 'Meunier', right: 'Vallée de la Marne — fruit' },
      { id: 'p4', left: 'Blanc de blancs', right: '100 % Chardonnay' },
    ],
  },
  cepagesQcm: {
    question: 'Un Blanc de noirs est élaboré à partir de…',
    choices: [
      { id: 'a', label: '100 % Chardonnay' },
      { id: 'b', label: 'Pinot Noir et/ou Meunier' },
      { id: 'c', label: 'Riesling' },
      { id: 'd', label: 'Uniquement du Meunier rosé' },
    ],
    correctId: 'b',
    explanation: 'Raisins noirs, jus clair, vin blanc (ou parfois teinté) effervescent.',
  },
  cepagesSpot: {
    question: 'Quelle cuvée vise souvent la minéralité et la jeunesse du Chardonnay ?',
    cards: [
      { id: 'a', emoji: '🤍', label: 'Blanc de blancs' },
      { id: 'b', emoji: '🌹', label: 'Rosé d\'assemblage' },
      { id: 'c', emoji: '🖤', label: 'Blanc de noirs' },
      { id: 'd', emoji: '🍬', label: 'Demi-sec' },
    ],
    correctId: 'a',
    explanation: 'Le blanc de blancs met en avant le Chardonnay : agrumes, craie, tension.',
  },
  appellationSlide: {
    emoji: '🏆', title: 'Lire une bouteille',
    body: 'AOC Champagne est unique. Mention du dosage (Brut, Extra Brut…).\nMillésimé = une seule année, déclaré les grandes années.\nGrand Cru / Premier Cru = communes classées, pas une pyramide identique à la Bourgogne.',
    highlight: 'NM = négociant-manipulant · RM = récoltant-manipulant',
    tip: 'Les RM sont des vignerons qui vinifient leur récolte. Les NM assemblent souvent beaucoup de crus.',
  },
  appellationSpot: {
    question: 'Que signifie RM sur une contre-étiquette ?',
    cards: [
      { id: 'a', emoji: '🏠', label: 'Récoltant-manipulant' },
      { id: 'b', emoji: '🏭', label: 'Négociant-manipulant' },
      { id: 'c', emoji: '📦', label: 'Marque de distributeur' },
      { id: 'd', emoji: '🚚', label: 'Coopérative' },
    ],
    correctId: 'a',
    explanation: 'RM = le vigneron élabore le Champagne à partir de ses raisins. NM = maison qui achète raisins/vins.',
  },
  appellationLabel: {
    instruction: 'Classe ces mentions.',
    items: [
      { number: 1, correctLabel: 'Brut Nature', hint: 'Peu ou pas de dosage' },
      { number: 2, correctLabel: 'Brut', hint: 'Le plus courant, jusqu\'à 12 g/L' },
      { number: 3, correctLabel: 'Millésimé', hint: 'Une seule année' },
      { number: 4, correctLabel: 'Non millésimé (NV)', hint: 'Assemblage d\'années — style de la maison' },
    ],
    options: ['Brut Nature', 'Brut', 'Millésimé', 'Non millésimé (NV)', 'Grand Cru 1855', 'IGP Méditerranée'],
  },
  appellationQcm: {
    question: 'Un Champagne millésimé…',
    choices: [
      { id: 'a', label: 'Est obligatoirement rosé' },
      { id: 'b', label: 'Provient d\'une seule année déclarée' },
      { id: 'c', label: 'Ne peut pas être brut' },
      { id: 'd', label: 'Est toujours un RM' },
    ],
    correctId: 'b',
    explanation: 'Le millésime est une déclaration qualitative, pas un type de producteur ni un dosage.',
  },
  maisonsSlide: {
    emoji: '🏰', title: 'Maisons de légende',
    body: '1. MOËT & CHANDON — volume, Impérial, Dom Pérignon (cuvée)\n2. VEUVE CLICQUOT — la Veuve, étiquette orange, remontage\n3. KRUG — fermentation bois, grande prestige, millésimes rares',
    highlight: 'Une cuvée prestige n\'est pas une AOC différente — c\'est le haut de gamme de la maison.',
    tip: 'Dom Pérignon est une cuvée de Moët, toujours millésimée.',
  },
  maisonsPair: {
    instruction: 'Associe.',
    pairs: [
      { id: 'm1', left: 'Veuve Clicquot', right: 'Label orange, veuve Clicquot' },
      { id: 'm2', left: 'Krug', right: 'Prestige, élevage soigné, Clos du Mesnil' },
      { id: 'm3', left: 'Dom Pérignon', right: 'Cuvée millésimée de Moët' },
    ],
  },
  maisonsQcm: {
    question: 'Dom Pérignon est…',
    choices: [
      { id: 'a', label: 'Une AOC distincte de Champagne' },
      { id: 'b', label: 'Une cuvée prestige millésimée (Moët)' },
      { id: 'c', label: 'Un cépage' },
      { id: 'd', label: 'Un dosage sucré obligatoire' },
    ],
    correctId: 'b',
    explanation: 'C\'est une marque / cuvée, pas une appellation à part.',
  },
  testQcm1: {
    question: 'Où naissent les bulles du Champagne AOC ?',
    choices: [
      { id: 'a', label: 'Dans la cuve close uniquement (Charmat)' },
      { id: 'b', label: 'Lors de la 2e fermentation en bouteille' },
      { id: 'c', label: 'En ajoutant du gaz en mise' },
      { id: 'd', label: 'Dans le fût de chêne' },
    ],
    correctId: 'b',
    explanation: 'Méthode traditionnelle = prise de mousse en bouteille.',
  },
  testSort: [
    { id: 't1', statement: 'Le Chardonnay est le seul cépage autorisé en Champagne.', isTrue: false, explanation: 'FAUX. Pinot Noir, Meunier, Chardonnay (et quelques oubliés rares).' },
    { id: 't2', statement: 'Épernay et Reims sont les deux pôles des grandes maisons.', isTrue: true, explanation: 'VRAI.' },
    { id: 't3', statement: 'Un extra-brut est plus sucré qu\'un demi-sec.', isTrue: false, explanation: 'FAUX. Extra-brut est très sec ; demi-sec est plus dosé.' },
    { id: 't4', statement: 'Le remuage rassemble le dépôt vers le goulot avant dégorgement.', isTrue: true, explanation: 'VRAI.' },
    { id: 't5', statement: 'Le Champagne rosé peut se faire par assemblage d\'un vin rouge de la région.', isTrue: true, explanation: 'VRAI. Spécificité champenoise : rosé d\'assemblage autorisé.' },
  ],
  testQcm2: {
    question: 'La Côte des Blancs est surtout le terroir du…',
    choices: [
      { id: 'a', label: 'Meunier' },
      { id: 'b', label: 'Chardonnay' },
      { id: 'c', label: 'Gamay' },
      { id: 'd', label: 'Riesling' },
    ],
    correctId: 'b',
    explanation: 'Craie, Chardonnay, blancs de blancs de référence (Avize, Cramant, Le Mesnil…).',
  },
});
