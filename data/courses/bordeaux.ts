import { buildRegionCourse } from '@/data/courses/buildRegionCourse';

export const BORDEAUX_COURSE = buildRegionCourse({
  id: 'bordeaux', title: 'Bordeaux', color: '#7B3F00', p: 'bx',
  geoSlide: {
    emoji: '🗺️', title: 'Bordeaux, où ça ?',
    body: 'Bordeaux est dans le sud-ouest de la France, en Gironde, à l\'estuaire de la Garonne et de la Dordogne — ensemble, elles forment la Gironde.\n\nLa rive gauche (Médoc, Graves) est à l\'ouest de la Garonne. La rive droite (Saint-Émilion, Pomerol) est au nord de la Dordogne.',
    highlight: 'Rive gauche = Cabernet · Rive droite = Merlot',
    tip: '« Rive gauche / rive droite » se lit en descendant le fleuve vers l\'océan.',
  },
  mapCorrectId: 'bordeaux',
  mapExplanation: 'Bordeaux est sur la façade atlantique, au sud-ouest. Le climat océanique adoucit les hivers et les étés.',
  zonesSlide: {
    emoji: '📍', title: 'Les grandes zones',
    body: '1️⃣ MÉDOC — rive gauche, Cabernet, châteaux classés 1855\n2️⃣ GRAVES & PESSAC-LÉOGNAN — rouges et blancs secs\n3️⃣ SAUTERNES — liquoreux, Botrytis\n4️⃣ SAINT-ÉMILION & POMEROL — rive droite, Merlot',
    highlight: 'Le classement de 1855 ne concerne que Médoc (et Haut-Brion en Graves) + Sauternes.',
    tip: 'Pomerol n\'a jamais été classé — et produit certains des vins les plus chers (Pétrus).',
  },
  capitalQcm: {
    question: 'Quelle ville est la capitale viticole de la Gironde ?',
    choices: [{ id: 'a', label: 'Pauillac' }, { id: 'b', label: 'Bordeaux' }, { id: 'c', label: 'Libourne' }, { id: 'd', label: 'Margaux' }],
    correctId: 'b',
    explanation: 'Bordeaux est la capitale. Libourne est le cœur de la rive droite. Pauillac et Margaux sont des appellations du Médoc.',
  },
  historySlide: {
    emoji: '⚓', title: 'Anglais, hollandais, 1855',
    body: 'Le négoce bordelais s\'est construit avec l\'Angleterre (claret) puis les Hollandais qui ont drainé les marais du Médoc au XVIIe siècle.\n\nEn 1855, Napoléon III demande un classement pour l\'Exposition universelle : 61 châteaux rouges (Médoc + Haut-Brion) et les Sauternes. Il n\'a presque pas bougé depuis (Mouton en 1973).',
    highlight: 'Classement de 1855 · quasi inchangé · Mouton promu 1er Cru en 1973',
    tip: 'Saint-Émilion a son propre classement, révisable. Pomerol n\'en a pas.',
  },
  historySort: [
    { id: 'h1', statement: 'Le classement de 1855 classe aussi Saint-Émilion et Pomerol.', isTrue: false, explanation: 'FAUX. 1855 = Médoc + Haut-Brion + Sauternes. Saint-Émilion a un classement à part. Pomerol aucun.' },
    { id: 'h2', statement: 'Château Mouton Rothschild a été promu Premier Cru en 1973.', isTrue: true, explanation: 'VRAI. Unique changement majeur du classement rouge de 1855.' },
    { id: 'h3', statement: 'Les Hollandais ont contribué à drainer le Médoc.', isTrue: true, explanation: 'VRAI. Au XVIIe siècle, le drainage a rendu le Médoc plantable à grande échelle.' },
    { id: 'h4', statement: 'Pétrus est un Premier Grand Cru classé 1855.', isTrue: false, explanation: 'FAUX. Pétrus est à Pomerol, non classé en 1855.' },
  ],
  historyFill: {
    instruction: 'Complète.',
    sentence: 'Le classement des châteaux du Médoc date de ___.',
    options: ['1789', '1855', '1945', '1973'],
    correctAnswer: '1855',
    explanation: '1855, pour l\'Exposition universelle de Paris, à la demande de Napoléon III.',
  },
  cepagesSlide: {
    emoji: '🍇', title: 'L\'art de l\'assemblage',
    body: '🔴 CABERNET SAUVIGNON — structure, cassis, tanins, rive gauche\n🔴 MERLOT — rondeur, prune, rive droite\n🔴 CABERNET FRANC — fraîcheur, violette\n🔴 PETIT VERDOT — épice, couleur\n⚪ SAUVIGNON + SÉMILLON — Graves secs et Sauternes',
    highlight: 'Bordeaux = assemblage. Rarement un cépage seul.',
    tip: 'Un Pauillac typique est dominé Cabernet. Un Pomerol est dominé Merlot.',
  },
  cepagesPair: {
    instruction: 'Associe zone et cépage dominant.',
    pairs: [
      { id: 'p1', left: 'Pauillac / Médoc', right: 'Cabernet Sauvignon' },
      { id: 'p2', left: 'Pomerol', right: 'Merlot' },
      { id: 'p3', left: 'Sauternes', right: 'Sémillon + Sauvignon + Botrytis' },
      { id: 'p4', left: 'Pessac-Léognan blanc', right: 'Sauvignon + Sémillon secs' },
    ],
  },
  cepagesQcm: {
    question: 'Pourquoi la rive gauche favorise-t-elle le Cabernet Sauvignon ?',
    choices: [
      { id: 'a', label: 'Parce que la loi l\'impose' },
      { id: 'b', label: 'Graviers chauds, drainage, maturité du Cabernet' },
      { id: 'c', label: 'Parce que le Merlot n\'y pousse pas' },
      { id: 'd', label: 'Parce qu\'il n\'y a pas d\'argile' },
    ],
    correctId: 'b',
    explanation: 'Les graves du Médoc se réchauffent et drainent : le Cabernet, tardif, y mûrit. À Pomerol, argiles plus froides : le Merlot est plus à l\'aise. Le Merlot existe aussi à gauche, en complément.',
  },
  cepagesSpot: {
    question: 'Quel cépage donne surtout cassis, poivron et tanins fermes ?',
    cards: [
      { id: 'a', emoji: '🖤', label: 'Cabernet Sauvignon' },
      { id: 'b', emoji: '🟣', label: 'Merlot' },
      { id: 'c', emoji: '🌸', label: 'Cabernet Franc' },
      { id: 'd', emoji: '🍯', label: 'Sémillon' },
    ],
    correctId: 'a',
    explanation: 'Le Cabernet Sauvignon est le cépage de structure du Médoc : cassis, parfois poivron si un peu vert, tanins qui demandent du temps.',
  },
  appellationSlide: {
    emoji: '🏆', title: 'Lire une étiquette bordelaise',
    body: 'On nomme le CHÂTEAU et l\'APPELLATION, rarement le cépage.\n\nMédoc < Haut-Médoc < communal (Pauillac, Margaux, Saint-Julien, Saint-Estèphe).\n\n1855 : 1er, 2e, 3e, 4e, 5e crus classés.\nCru Bourgeois = autre échelle, dans le Médoc.',
    highlight: 'Le nom du château + l\'AOC en disent plus que le cépage.',
    tip: '« Grand vin » sur l\'étiquette n\'est pas un niveau officiel — c\'est souvent le premier vin du château.',
  },
  appellationSpot: {
    question: 'Quelle mention n\'est PAS un niveau du classement 1855 ?',
    cards: [
      { id: 'a', emoji: '1️⃣', label: 'Premier Cru' },
      { id: 'b', emoji: '5️⃣', label: 'Cinquième Cru' },
      { id: 'c', emoji: '🏅', label: 'Cru Bourgeois' },
      { id: 'd', emoji: '🍯', label: 'Premier Cru Supérieur (Yquem)' },
    ],
    correctId: 'c',
    explanation: 'Cru Bourgeois est un classement / label distinct, pas une marche de 1855. Yquem est Premier Cru Supérieur en Sauternes.',
  },
  appellationLabel: {
    instruction: 'Replace chaque lieu dans le bon camp.',
    items: [
      { number: 1, correctLabel: 'Pauillac', hint: 'Rive gauche — Lafite, Latour, Mouton' },
      { number: 2, correctLabel: 'Pomerol', hint: 'Rive droite — Pétrus, non classé 1855' },
      { number: 3, correctLabel: 'Sauternes', hint: 'Liquoreux — Yquem' },
      { number: 4, correctLabel: 'Saint-Émilion', hint: 'Rive droite — plateau calcaire' },
    ],
    options: ['Pauillac', 'Pomerol', 'Sauternes', 'Saint-Émilion', 'Chablis', 'Bandol'],
  },
  appellationQcm: {
    question: 'Combien de Premiers Crus rouges dans le classement de 1855 aujourd\'hui ?',
    choices: [{ id: 'a', label: '4' }, { id: 'b', label: '5' }, { id: 'c', label: '8' }, { id: 'd', label: '61' }],
    correctId: 'b',
    explanation: 'Cinq : Lafite, Latour, Margaux, Haut-Brion, et Mouton depuis 1973. 61 est le total des rouges classés.',
  },
  maisonsSlide: {
    emoji: '🏰', title: 'Châteaux à connaître',
    body: '1. CH. MARGAUX — élégance, appellation Margaux\n2. CH. LATOUR — puissance, Pauillac, tour historique\n3. CH. HAUT-BRION — Graves, seul non-Médoc en 1855 (rouges)\n\nCôté rive droite : Pétrus, Ausone, Cheval Blanc.',
    highlight: 'Haut-Brion est en Graves, pas dans le Médoc — déjà 1er Cru en 1855.',
    tip: 'Le « château » bordelais est une marque de propriété, pas forcément un château fort.',
  },
  maisonsPair: {
    instruction: 'Associe le château à sa signature.',
    pairs: [
      { id: 'm1', left: 'Château d\'Yquem', right: 'Sauternes — Premier Cru Supérieur' },
      { id: 'm2', left: 'Pétrus', right: 'Pomerol — Merlot de légende' },
      { id: 'm3', left: 'Château Mouton Rothschild', right: 'Pauillac — étiquette d\'artiste, 1er Cru 1973' },
    ],
  },
  maisonsQcm: {
    question: 'Quel château n\'est PAS un Premier Cru 1855 (rouge) ?',
    choices: [
      { id: 'a', label: 'Château Latour' },
      { id: 'b', label: 'Château Cheval Blanc' },
      { id: 'c', label: 'Château Margaux' },
      { id: 'd', label: 'Château Haut-Brion' },
    ],
    correctId: 'b',
    explanation: 'Cheval Blanc est à Saint-Émilion (Premier Grand Cru Classé A selon les classements locaux), pas dans la liste 1855.',
  },
  testQcm1: {
    question: 'Un vin de Pomerol est en général dominé par…',
    choices: [
      { id: 'a', label: 'Le Cabernet Sauvignon' },
      { id: 'b', label: 'Le Merlot' },
      { id: 'c', label: 'Le Sémillon' },
      { id: 'd', label: 'Le Gamay' },
    ],
    correctId: 'b',
    explanation: 'Pomerol = terroir d\'argile, Merlot roi. Le Cabernet Franc peut compléter (Pétrus est presque 100 % Merlot).',
  },
  testSort: [
    { id: 't1', statement: 'La rive gauche de Bordeaux est le royaume historique du Cabernet Sauvignon.', isTrue: true, explanation: 'VRAI. Médoc et Graves : graves, Cabernet.' },
    { id: 't2', statement: 'Tous les grands Bordeaux indiquent le cépage sur l\'étiquette, comme en Alsace.', isTrue: false, explanation: 'FAUX. On vend le château et l\'appellation, pas le cépage.' },
    { id: 't3', statement: 'Le Sauternes est un vin liquoreux aidé par la pourriture noble.', isTrue: true, explanation: 'VRAI. Botrytis cinerea concentre sucre et arômes.' },
    { id: 't4', statement: 'Libourne est la capitale du Médoc.', isTrue: false, explanation: 'FAUX. Libourne = rive droite. Le Médoc est rive gauche.' },
    { id: 't5', statement: 'Cru Bourgeois et Cru classé 1855 sont la même hiérarchie.', isTrue: false, explanation: 'FAUX. Deux systèmes différents dans le Médoc.' },
  ],
  testQcm2: {
    question: 'Quel assemblage décrit le mieux un Sauternes ?',
    choices: [
      { id: 'a', label: 'Pinot Noir + Chardonnay' },
      { id: 'b', label: 'Sémillon + Sauvignon (souvent + Muscadelle), botrytisés' },
      { id: 'c', label: 'Merlot + Tannat' },
      { id: 'd', label: 'Chenin 100 % sec' },
    ],
    correctId: 'b',
    explanation: 'Sémillon (rondeur, botrytis) et Sauvignon (fraîcheur), parfois Muscadelle.',
  },
});
