import { buildRegionCourse } from '@/data/courses/buildRegionCourse';
import type { Course } from '@/data/courseTypes';

const _LOIRE_BASE = buildRegionCourse({
  id: 'loire', title: 'Val de Loire', color: '#558B2F', p: 'lo',
  geoSlide: {
    emoji: '🗺️', title: 'La Loire, un fleuve-vignoble',
    body: 'Du Muscadet (Atlantique) au Centre-Loire (Sancerre), c\'est le plus long vignoble de France : près de 1 000 km de vignes le long du plus long fleuve du pays. Quatre grands tronçons : Pays Nantais, Anjou-Saumur, Touraine, Centre-Loire.\n\nLe style change avec le climat : océanique et iodé à l\'ouest (Muscadet), continental et solaire à l\'est (Sancerre). Entre les deux, le tuffeau — cette pierre calcaire tendre creusée de caves — abrite les élevages de Vouvray et de Saumur.\n\nRepère amusant : Sancerre est plus près de la Bourgogne (100 km de Chablis) que de Nantes. D\'où son style « bourguignon » par le sérieux, ligérien par le fruit.',
    highlight: 'Océan → continent : le style change le long du fleuve',
    tip: 'Sancerre est plus près de la Bourgogne que de Nantes. Retiens le fil du fleuve d\'ouest en est : Muscadet → Anjou → Touraine → Sancerre.',
  },
  mapCorrectId: 'loire',
  mapExplanation: 'La Loire traverse le Centre-Ouest : Nantes à l\'ouest (Muscadet), Sancerre à l\'est (Sauvignon). Entre les deux, Angers, Saumur et Tours jalonnent le Chenin et le Cabernet Franc.',
  zonesSlide: {
    emoji: '📍', title: 'Quatre étapes',
    body: '1️⃣ PAYS NANTAIS — Melon de Bourgogne, Muscadet iodé, souvent élevé « sur lie ». L\'accord huîtres par excellence.\n2️⃣ ANJOU-SAUMUR — le royaume du Chenin (Savennières sec, Coteaux du Layon doux, Saumur effervescent) + Cabernet Franc (Saumur-Champigny).\n3️⃣ TOURAINE — Vouvray (Chenin tout-terrain : sec, tendre, moelleux, bulles), Chinon et Bourgueil (Cabernet Franc).\n4️⃣ CENTRE — Sancerre, Pouilly-Fumé, Menetou-Salon : Sauvignon sur silex et calcaire.\n\nTrois cépages-clés : Melon, Chenin, Sauvignon (+ Cabernet Franc en rouge).\n\nPiège orthographique qui coûte cher : Pouilly-FUMÉ (Loire, Sauvignon) ≠ Pouilly-FUISSÉ (Mâconnais, Bourgogne, Chardonnay). Un mot change, tout change : région, cépage, prix.',
    highlight: 'Trois cépages-clés : Melon, Chenin, Sauvignon (+ Cabernet Franc).',
    tip: 'Pouilly-Fumé (Loire) ≠ Pouilly-Fuissé (Mâconnais, Chardonnay). Vérifie toujours le « Fumé / Fuissé » avant de payer.',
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
    explanation: 'Pouilly-Fumé = Sauvignon de Loire, sur la rive droite… de la Loire, face à Sancerre qui est sur l\'autre rive. Pouilly-Fuissé = Chardonnay du Mâconnais bourguignon, 300 km plus à l\'est. Le « fumé » évoque le silex ; le « Fuissé » est un village. Deux mondes, une lettre.',
  },
  historySlide: {
    emoji: '🏰', title: 'Rois, châteaux, AOC',
    body: 'La Loire a abreuvé la cour de France : Rabelais chantait déjà Chinon (« buvez ! »), Henri II et les rois de la Renaissance en firent le « jardin de France ». Ronsard célébrait les coteaux, et le Cabernet Franc local s\'appelait le « Breton » — du nom de l\'abbé Breton qui l\'aurait diffusé au XVIIe siècle.\n\nLe phylloxéra (fin XIXe) puis les AOC ont figé des identités de villages : Sancerre blanc qui explose après-guerre grâce aux Parisiens, Muscadet « sur lie » codifié, Chenin d\'Anjou trop longtemps sous-estimé et aujourd\'hui en pleine renaissance (Savennières, Layon).\n\nLe Chenin est le caméléon français : sec, demi-sec, moelleux, liquoreux ET effervescent — parfois tout cela dans le même village de Vouvray.',
    highlight: 'Le Chenin peut être sec, demi-sec, moelleux ou effervescent.',
    tip: '« Sur lie » au Muscadet : élevage sur lies fines, plus de gras et parfois un léger perlant. C\'est écrit sur l\'étiquette — cherche la mention.',
  },
  historySort: [
    { id: 'h1', statement: 'Pouilly-Fumé et Pouilly-Fuissé sont la même appellation.', isTrue: false, explanation: 'FAUX. Fumé = Loire, Sauvignon. Fuissé = Mâconnais (Bourgogne), Chardonnay. Vérifie la région sur la contre-étiquette : c\'est l\'erreur la plus chère du rayon Loire.' },
    { id: 'h2', statement: 'Le Muscadet est élaboré à partir du Melon de Bourgogne.', isTrue: true, explanation: 'VRAI. Malgré son nom, le cépage s\'appelle Melon (de Bourgogne) — un bourguignon exilé après le gel de 1709, adopté par les Nantais. Léger, citronné, iodé : l\'huître l\'attend.' },
    { id: 'h3', statement: 'Le Chenin ne sert qu\'aux vins doux.', isTrue: false, explanation: 'FAUX. Savennières est souvent très sec et de grande garde ; Vouvray explore tout le spectre, du sec au moelleux en passant par les fines bulles. Un seul cépage, cinq visages.' },
    { id: 'h4', statement: 'Chinon est une zone de Cabernet Franc.', isTrue: true, explanation: 'VRAI. Comme Bourgueil et Saumur-Champigny. Rabelais, enfant de Chinon, en vantait déjà les vins : framboise, poivron doux, fraîcheur — à servir légèrement frais, avec charcuterie ou rôti.' },
  ],
  historyFill: {
    instruction: 'Complète.',
    sentence: 'Le cépage du Muscadet est le ___.',
    options: ['Sauvignon', 'Chenin', 'Melon de Bourgogne', 'Chardonnay'],
    correctAnswer: 'Melon de Bourgogne',
    explanation: 'Melon, souvent élevé sur lie — ce qui lui donne ce petit gras et ce perlant si agréables avec les fruits de mer. Son nom dit son origine bourguignonne ; son style dit l\'Atlantique.',
  },
  cepagesSlide: {
    emoji: '🍇', title: 'Quatre cépages, un fleuve',
    body: '⚪ MELON — Muscadet : citron, mer, iode. Le blanc d\'huîtres, simple et franc.\n⚪ CHENIN — pomme, tilleul, cire, miel avec l\'âge ; du Savennières sec et austère au Layon liquoreux. Le grand blanc de garde de l\'Anjou.\n⚪ SAUVIGNON — buis, agrumes, silex et pierre à fusil dans le Centre ; nerveux et éclatant jeune.\n🔴 CABERNET FRANC — poivron doux, framboise, graphite ; de Chinon à Saumur-Champigny, le rouge de Loire par excellence.\n\nLe Sauvignon de Sancerre n\'est pas le Sauvignon de Bordeaux : ici, pas de Sémillon pour l\'arrondir — c\'est la tension pure, le silex, la vivacité. Et le Cabernet Franc ligérien est plus frais et digeste que beaucoup de Francs de rive droite bordelaise : sers-le à 15-16 °C, il te le rendra.',
    highlight: 'Le Sauvignon de Sancerre n\'est pas le Sauvignon de Bordeaux.',
    tip: 'Le Cabernet Franc ligérien est plus frais que beaucoup de Francs de rive droite bordelaise. Accords : Muscadet + huîtres ; Sancerre + Crottin de Chavignol ; Chinon + charcuterie.',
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
    explanation: 'Le Cabernet Franc — appelé ici « Breton » — est le rouge de Loire par excellence : framboise, poivron doux, fraîcheur. À Chinon, les cuvées de coteaux (silex, tuffeau) gardent dix ans et plus ; celles de sables se boivent jeunes et fraîches.',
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
    explanation: 'Le « fumé » de Pouilly-Fumé évoque silex et fumée, sur Sauvignon — surtout sur les terroirs de silex. Accord : sandre au beurre blanc, chèvre frais, asperges. Et retiens : à Sancerre, les « caillottes » (calcaire) donnent un style plus tendre que le silex.',
  },
  appellationSlide: {
    emoji: '🏆', title: 'Appellations à ne pas mélanger',
    body: 'MUSCADET SÈVRE-ET-MAINE (le haut du panier du Muscadet, sur lie) · SAVENNIÈRES (Chenin sec de garde : Roche aux Moines, Coulée de Serrant) · COTEAUX DU LAYON (doux, avec Quarts de Chaume et Bonnezeaux en grands crus) · VOUVRAY (tout le spectre du Chenin) · CHINON (rouge) · SANCERRE · POUILLY-FUMÉ · MENETOU-SALON (le « petit Sancerre » malin).\n\nMême cépage Chenin, deux destins : Savennières (souvent SEC et austère jeune) vs Layon (MOELLEUX). Lis toujours la mention de douceur : « sec », « demi-sec », « moelleux » — tout est écrit.\n\nBon à savoir : Sancerre existe aussi en ROUGE et ROSÉ (Pinot Noir), minoritaires mais charmants — un piège amusant en dégustation à l\'aveugle.',
    highlight: 'Même cépage Chenin : Savennières (souvent sec) vs Layon (moelleux).',
    tip: 'Sancerre existe aussi en rouge et rosé (Pinot Noir), minoritaires. Et Menetou-Salon, voisin méconnu, offre le style Sancerre pour nettement moins cher.',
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
    explanation: 'Layon, Quarts de Chaume, Bonnezeaux : Chenin de pourriture noble ou de passerillage — coing, miel, cire. Accord : tarte aux pommes, foie gras, roquefort. Ils vieillissent des décennies pour quelques dizaines d\'euros : parmi les plus beaux rapports garde-prix de France.',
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
    explanation: 'Roche aux Moines, Coulée de Serrant (le monopole de Nicolas Joly, en biodynamie) : des icônes du Chenin sec, austères jeunes, magnifiques après cinq à dix ans. Accord : sandre, volaille à la crème, fromages de chèvre affinés.',
  },
  maisonsSlide: {
    emoji: '🏰', title: 'Noms à retenir',
    body: '1. DIDIER DAGUENEAU (Pouilly-Fumé, aujourd\'hui domaine Louis-Benjamin Dagueneau) — les cuvées Silex et Pur Sang ont hissé le Sauvignon au rang des blancs de collection ; travail maniaque de la vigne.\n2. DOMAINE HUET (Vouvray) — biodynamie historique depuis des décennies, trois coteaux mythiques (Le Haut-Lieu, Le Mont, Clos du Bourg), du sec au moelleux.\n3. CLOS ROUGEARD (Saumur-Champigny) — le Cabernet Franc culte des frères Foucault, élevage long, garde immense.\n4. DOMAINE DE LA PÉPIÈRE (Muscadet) — la preuve que le Muscadet peut être grand, sur les granites de Sèvre-et-Maine.\n\nLa Loire est un pays de VIGNERONS plus que de grandes maisons de négoce : suis les noms de domaines, pas les marques.',
    highlight: 'La Loire est un pays de vignerons plus que de grandes maisons de négoce.',
    tip: 'Dagueneau a hissé Pouilly-Fumé au rang des blancs de collection. Pour un budget doux, les Muscadet de la Pépière ou de l\'Écu prouvent que l\'ouest aussi fait des merveilles.',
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
    explanation: 'Cuvées Silex, Pur Sang, Buisson Renard… Un travail de vigneron-artiste (disparu en 2008, domaine repris par ses enfants) qui a prouvé que le Sauvignon pouvait jouer dans la cour des grands blancs. Goût : silex, agrumes, tension électrique.',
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
    explanation: 'Nantes (ouest, Atlantique) puis Anjou-Touraine (Chenin, Cabernet Franc) puis Centre-Loire (Sancerre, Sauvignon) à l\'est. Suis le fleuve, tu suis les styles : iodé → miel → silex.',
  },
  testSort: [
    { id: 't1', statement: 'Le Melon de Bourgogne est le cépage du Muscadet.', isTrue: true, explanation: 'VRAI. Un bourguignon exilé en 1709, devenu l\'âme de l\'Atlantique. Cherche « Sèvre-et-Maine sur lie » : c\'est le haut du panier.' },
    { id: 't2', statement: 'Sancerre est uniquement rouge.', isTrue: false, explanation: 'FAUX. Surtout blanc Sauvignon ; il existe rouge et rosé de Pinot Noir, minoritaires mais réels — un piège adoré des quiz.' },
    { id: 't3', statement: 'Le Cabernet Franc est le rouge emblématique de Chinon.', isTrue: true, explanation: 'VRAI. Framboise, poivron doux, fraîcheur — sers-le à 15-16 °C avec de la charcuterie ou un rôti froid.' },
    { id: 't4', statement: 'Pouilly-Fuissé est une AOC de Loire.', isTrue: false, explanation: 'FAUX. C\'est en Mâconnais (Bourgogne), en Chardonnay. Pouilly-Fumé = Loire, Sauvignon. Une lettre, 300 km d\'écart.' },
    { id: 't5', statement: 'Le Chenin peut faire des vins secs et des vins doux.', isTrue: true, explanation: 'VRAI. Grande amplitude du cépage : Savennières sec, Vouvray demi-sec, Layon liquoreux — lis toujours la mention de douceur sur l\'étiquette.' },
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
    explanation: 'Les lies (levures mortes) nourrissent le vin pendant l\'hiver : plus de gras, d\'arômes de pain frais, parfois un léger perlant. Rien à voir avec le vin jaune du Jura (voile) ni avec la Champagne (tirage).',
  },
});

_LOIRE_BASE.modules[4].activities.push({
  type: 'slide',
  id: 'lo_s7',
  emoji: '🍷',
  title: 'Bouteilles repères : goûte pour comprendre',
  body: 'ACCESSIBLE — Domaine de la Pépière, Muscadet Sèvre-et-Maine sur lie (autour d\'une douzaine d\'euros, en caviste) : citron, iode, tension, parfois un perlant. Il t\'apprend le Muscadet sérieux — oublie les clichés acides : avec des huîtres ou des moules, c\'est l\'accord parfait.\n\nPRESTIGE — Domaine Didier Dagueneau, Pouilly-Fumé Silex (de l\'ordre de 100-150 €) : le Sauvignon stratosphérique — pierre à fusil, agrumes, longueur immense. Il t\'apprend jusqu\'où un « simple » Sauvignon peut aller. Entre les deux, un Sancerre de Vacheron ou un Vouvray du domaine Huet (quelques dizaines d\'euros) montrent le milieu de gamme ligérien au sommet.\n\nRepère prix : un bon Chinon de vignerons (Baudry, Joguet) autour d\'une vingtaine d\'euros t\'offre le Cabernet Franc de coteaux sans attendre.',
  highlight: '1 Muscadet pour l\'iode · 1 Silex pour le sommet',
  tip: 'Sers les blancs ligériens à 10-12 °C et le Chinon à 15-16 °C : trop chaud, le Franc perd sa fraîcheur ; trop froid, il se tait.',
});

_LOIRE_BASE.modules[5].activities.push({
  type: 'qcm',
  id: 'lo_q7',
  question: 'Sur une carte, tu veux un Pouilly-Fumé mais on ne propose qu\'un Pouilly-Fuissé au même prix. Que faire ?',
  choices: [
    { id: 'a', label: 'Accepter : c\'est la même chose, une lettre près' },
    { id: 'b', label: 'Refuser le rapprochement : Fuissé = Bourgogne Chardonnay, pas Loire Sauvignon' },
    { id: 'c', label: 'Demander un Muscadet à la place, c\'est identique' },
    { id: 'd', label: 'Prendre le Fuissé en espérant du silex fumé' },
  ],
  correctId: 'b',
  explanation: 'Pouilly-Fuissé = Mâconnais bourguignon, Chardonnay rond et fruité ; Pouilly-Fumé = Loire, Sauvignon tendu et minéral. Les deux sont bons, mais ce ne sont pas des substituts : choisis selon ton envie (rondeur beurrée ou tension minérale), pas selon le nom.',
});

export const LOIRE_COURSE: Course = _LOIRE_BASE;
