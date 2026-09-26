import { buildRegionCourse } from '@/data/courses/buildRegionCourse';

export const LOIRE_COURSE = buildRegionCourse({
  id: 'loire', title: 'Val de Loire', color: '#558B2F', p: 'lo',
  geoSlide: {
    emoji: '🗺️', title: 'La Loire, un fleuve-vignoble',
    body: 'Du Muscadet (Atlantique) au Centre-Loire (Sancerre), c\'est le plus long vignoble de France. Quatre grands bouts : Pays Nantais, Anjou-Saumur, Touraine, Centre.',
    highlight: 'Océan → continent : le style change le long du fleuve',
    tip: 'Sancerre est plus près de la Bourgogne que de Nantes.',
  },
  mapCorrectId: 'loire',
  mapExplanation: 'La Loire traverse le Centre-Ouest. Nantes à l\'ouest, Sancerre à l\'est.',
  zonesSlide: {
    emoji: '📍', title: 'Quatre étapes',
    body: '1️⃣ PAYS NANTAIS — Melon, Muscadet, iodé\n2️⃣ ANJOU-SAUMUR — Chenin sec, doux, bulles, Cabernet Franc\n3️⃣ TOURAINE — Vouvray, Chinon, Bourgueil\n4️⃣ CENTRE — Sancerre, Pouilly-Fumé, Sauvignon',
    highlight: 'Trois cépages-clés : Melon, Chenin, Sauvignon (+ Cabernet Franc).',
    tip: 'Pouilly-Fumé (Loire) ≠ Pouilly-Fuissé (Mâconnais, Chardonnay).',
  },
  capitalQcm: {
    question: 'Pouilly-Fumé se trouve…',
    choices: [
      { id: 'a', label: 'En Mâconnais, à côté du Pouilly-Fuissé' },
      { id: 'b', label: 'Dans le Centre-Loire, face à Sancerre' },
      { id: 'c', label: 'En Médoc' },
      { id: 'd', label: 'En Champagne' },
    ],
    correctId: 'b',
    explanation: 'Pouilly-Fumé = Sauvignon, Loire. Pouilly-Fuissé = Chardonnay, Bourgogne du sud.',
  },
  historySlide: {
    emoji: '🏰', title: 'Rois, châteaux, AOC',
    body: 'La Loire a abreuvé la cour (Chinon, « jardin de France »). Le phylloxéra puis les AOC ont figé des identités de villages : Sancerre blanc après-guerre, Muscadet sur lie, Chenin d\'Anjou trop longtemps sous-estimé.',
    highlight: 'Le Chenin peut être sec, demi-sec, moelleux ou effervescent.',
    tip: '« Sur lie » au Muscadet : élevage sur lies, plus de gras et de perlant.',
  },
  historySort: [
    { id: 'h1', statement: 'Pouilly-Fumé et Pouilly-Fuissé sont la même appellation.', isTrue: false, explanation: 'FAUX. Fumé = Loire Sauvignon. Fuissé = Mâconnais Chardonnay.' },
    { id: 'h2', statement: 'Le Muscadet est élaboré à partir du Melon de Bourgogne.', isTrue: true, explanation: 'VRAI. Malgré son nom, le cépage s\'appelle Melon.' },
    { id: 'h3', statement: 'Le Chenin ne sert qu\'aux vins doux.', isTrue: false, explanation: 'FAUX. Savennières est souvent très sec. Vouvray explore tout le spectre.' },
    { id: 'h4', statement: 'Chinon est une zone de Cabernet Franc.', isTrue: true, explanation: 'VRAI. Comme Bourgueil et Saumur-Champigny.' },
  ],
  historyFill: {
    instruction: 'Complète.',
    sentence: 'Le cépage du Muscadet est le ___.',
    options: ['Sauvignon', 'Chenin', 'Melon de Bourgogne', 'Chardonnay'],
    correctAnswer: 'Melon de Bourgogne',
    explanation: 'Melon, souvent élevé sur lie.',
  },
  cepagesSlide: {
    emoji: '🍇', title: 'Quatre cépages, un fleuve',
    body: '⚪ MELON — Muscadet, citron, mer\n⚪ CHENIN — pomme, tilleul, cire, sec à liquoreux\n⚪ SAUVIGNON — buis, agrumes, silex (Centre)\n🔴 CABERNET FRANC — poivron, framboise, Touraine/Anjou',
    highlight: 'Le Sauvignon de Sancerre n\'est pas le Sauvignon de Bordeaux.',
    tip: 'Le Cabernet Franc ligérien est plus frais que beaucoup de Francs de rive droite bordelaise.',
  },
  cepagesPair: {
    instruction: 'Associe.',
    pairs: [
      { id: 'p1', left: 'Muscadet', right: 'Melon de Bourgogne' },
      { id: 'p2', left: 'Vouvray / Savennières', right: 'Chenin' },
      { id: 'p3', left: 'Sancerre', right: 'Sauvignon Blanc' },
      { id: 'p4', left: 'Chinon', right: 'Cabernet Franc' },
    ],
  },
  cepagesQcm: {
    question: 'Quel cépage relie Chinon, Bourgueil et Saumur-Champigny ?',
    choices: [
      { id: 'a', label: 'Pinot Noir' },
      { id: 'b', label: 'Cabernet Franc' },
      { id: 'c', label: 'Syrah' },
      { id: 'd', label: 'Tannat' },
    ],
    correctId: 'b',
    explanation: 'Le Cabernet Franc (Breton) est le rouge de Loire par excellence.',
  },
  cepagesSpot: {
    question: 'Quel blanc est souvent décrit « silex / pierre à fusil » à Pouilly-Fumé ?',
    cards: [
      { id: 'a', emoji: '🍋', label: 'Sauvignon' },
      { id: 'b', emoji: '🍏', label: 'Chenin' },
      { id: 'c', emoji: '🍈', label: 'Melon' },
      { id: 'd', emoji: '🌸', label: 'Gewurztraminer' },
    ],
    correctId: 'a',
    explanation: 'Le « fumé » de Pouilly-Fumé évoque silex et fumée, sur Sauvignon.',
  },
  appellationSlide: {
    emoji: '🏆', title: 'Appellations à ne pas mélanger',
    body: 'Muscadet Sèvre-et-Maine · Savennières · Coteaux du Layon (doux) · Vouvray · Chinon · Sancerre · Pouilly-Fumé · Menetou-Salon.',
    highlight: 'Même cépage Chenin : Savennières (souvent sec) vs Layon (moelleux).',
    tip: 'Sancerre existe aussi en rouge et rosé (Pinot Noir), minoritaires.',
  },
  appellationSpot: {
    question: 'Quelle AOC est surtout un Chenin de vins liquoreux ?',
    cards: [
      { id: 'a', emoji: '🍯', label: 'Coteaux du Layon' },
      { id: 'b', emoji: '🦪', label: 'Muscadet' },
      { id: 'c', emoji: '🍋', label: 'Pouilly-Fumé' },
      { id: 'd', emoji: '🍒', label: 'Chinon' },
    ],
    correctId: 'a',
    explanation: 'Layon, Quarts de Chaume, Bonnezeaux : Chenin de pourriture noble ou passerillage.',
  },
  appellationLabel: {
    instruction: 'Place chaque AOC.',
    items: [
      { number: 1, correctLabel: 'Muscadet', hint: 'Ouest — Atlantique, Melon' },
      { number: 2, correctLabel: 'Vouvray', hint: 'Touraine — Chenin' },
      { number: 3, correctLabel: 'Chinon', hint: 'Rouge — Cabernet Franc' },
      { number: 4, correctLabel: 'Sancerre', hint: 'Est — Sauvignon' },
    ],
    options: ['Muscadet', 'Vouvray', 'Chinon', 'Sancerre', 'Pauillac', 'Barolo'],
  },
  appellationQcm: {
    question: 'Où se trouve Savennières ?',
    choices: [
      { id: 'a', label: 'En Anjou, Chenin souvent sec et de garde' },
      { id: 'b', label: 'En Médoc' },
      { id: 'c', label: 'En Alsace Grand Cru' },
      { id: 'd', label: 'En Champagne' },
    ],
    correctId: 'a',
    explanation: 'Roche aux Moines, Coulée de Serrant : icônes du Chenin sec.',
  },
  maisonsSlide: {
    emoji: '🏰', title: 'Noms à retenir',
    body: '1. DIDIER DAGUENEAU — Pouilly-Fumé, Silex, légende du Sauvignon\n2. HUET — Vouvray, biodynamie historique\n3. CLOSEL / JOLY — Savennières, Coulée de Serrant (Joly)',
    highlight: 'La Loire est un pays de vignerons plus que de grandes maisons de négoce.',
    tip: 'Dagueneau a hissé Pouilly-Fumé au rang des blancs de collection.',
  },
  maisonsPair: {
    instruction: 'Associe.',
    pairs: [
      { id: 'm1', left: 'Didier Dagueneau', right: 'Pouilly-Fumé — Silex' },
      { id: 'm2', left: 'Domaine Huet', right: 'Vouvray — Chenin' },
      { id: 'm3', left: 'Nicolas Joly', right: 'Coulée de Serrant — Savennières' },
    ],
  },
  maisonsQcm: {
    question: 'Didier Dagueneau est associé à…',
    choices: [
      { id: 'a', label: 'Le Muscadet sur lie' },
      { id: 'b', label: 'Pouilly-Fumé de très haute expression' },
      { id: 'c', label: 'Le Champagne Krug' },
      { id: 'd', label: 'Le Madiran' },
    ],
    correctId: 'b',
    explanation: 'Cuvées Silex, Pur Sang, etc.',
  },
  testQcm1: {
    question: 'De l\'ouest vers l\'est, l\'ordre le plus juste est…',
    choices: [
      { id: 'a', label: 'Sancerre → Vouvray → Muscadet' },
      { id: 'b', label: 'Muscadet → Anjou/Touraine → Sancerre' },
      { id: 'c', label: 'Chinon → Champagne → Muscadet' },
      { id: 'd', label: 'Pauillac → Muscadet → Alsace' },
    ],
    correctId: 'b',
    explanation: 'Nantes (ouest) puis Anjou-Touraine puis Centre-Loire (Sancerre) à l\'est.',
  },
  testSort: [
    { id: 't1', statement: 'Le Melon de Bourgogne est le cépage du Muscadet.', isTrue: true, explanation: 'VRAI.' },
    { id: 't2', statement: 'Sancerre est uniquement rouge.', isTrue: false, explanation: 'FAUX. Surtout blanc Sauvignon ; il existe rouge/rosé Pinot.' },
    { id: 't3', statement: 'Le Cabernet Franc est le rouge emblématique de Chinon.', isTrue: true, explanation: 'VRAI.' },
    { id: 't4', statement: 'Pouilly-Fuissé est une AOC de Loire.', isTrue: false, explanation: 'FAUX. C\'est en Mâconnais (Bourgogne).' },
    { id: 't5', statement: 'Le Chenin peut faire des vins secs et des vins doux.', isTrue: true, explanation: 'VRAI. Grande amplitude du cépage.' },
  ],
  testQcm2: {
    question: '« Sur lie » pour un Muscadet signifie surtout…',
    choices: [
      { id: 'a', label: 'Ajout de liqueur de tirage champenoise' },
      { id: 'b', label: 'Élevage sur lies, plus de texture et parfois un perlant' },
      { id: 'c', label: 'Vendanges en décembre uniquement' },
      { id: 'd', label: 'Élevage 6 ans sous voile' },
    ],
    correctId: 'b',
    explanation: 'Les lies (levures mortes) nourrissent le vin. Rien à voir avec le vin jaune.',
  },
});
