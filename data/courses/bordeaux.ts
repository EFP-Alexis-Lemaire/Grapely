import { buildRegionCourse } from '@/data/courses/buildRegionCourse';
import type { Course } from '@/data/courseTypes';

const _BORDEAUX_BASE = buildRegionCourse({
  id: 'bordeaux', title: 'Bordeaux', color: '#7B3F00', p: 'bx',
  geoSlide: {
    emoji: '🗺️', title: 'Bordeaux, où ça ?',
    body: 'Bordeaux est dans le sud-ouest de la France, en Gironde, au confluent de la Garonne et de la Dordogne — ensemble, elles forment l\'estuaire de la Gironde, le plus grand d\'Europe.\n\nLa rive gauche (Médoc, Graves) est à l\'ouest de la Garonne. La rive droite (Saint-Émilion, Pomerol) est au nord de la Dordogne.\n\nLe climat océanique adoucit tout : hivers doux, étés tempérés, mais automnes parfois pluvieux — d\'où l\'importance des millésimes ici, plus qu\'ailleurs. Le port de Bordeaux a fait la fortune du vignoble dès le Moyen Âge, avec l\'Angleterre qui achetait son « claret ».',
    highlight: 'Rive gauche = Cabernet · Rive droite = Merlot',
    tip: '« Rive gauche / rive droite » se lit en descendant le fleuve vers l\'océan. Au restaurant, demande-toi d\'abord : rive gauche (structure, garde) ou rive droite (rondeur, accès plus jeune) ?',
  },
  mapCorrectId: 'bordeaux',
  mapExplanation: 'Bordeaux est sur la façade atlantique, au sud-ouest. L\'océan adoucit le climat mais apporte la pluie d\'automne : les belles années sèches valent de l\'or, et les prix suivent.',
  zonesSlide: {
    emoji: '📍', title: 'Les grandes zones',
    body: '1️⃣ MÉDOC — rive gauche, Cabernet Sauvignon sur graves, châteaux classés en 1855. Les communales prestigieuses : Pauillac, Margaux, Saint-Julien, Saint-Estèphe.\n2️⃣ GRAVES & PESSAC-LÉOGNAN — rouges et grands blancs secs (Sauvignon + Sémillon), aux portes de la ville de Bordeaux.\n3️⃣ SAUTERNES & BARSAC — liquoreux de pourriture noble, au sud.\n4️⃣ SAINT-ÉMILION & POMEROL — rive droite, Merlot sur argile et calcaire. Saint-Émilion a son classement propre et révisable ; Pomerol n\'a JAMAIS été classé — et produit Pétrus, l\'un des vins les plus chers du monde.\n\nPiège de carte : Pauillac, Margaux ou Saint-Julien ne sont pas des châteaux, ce sont des COMMUNES. Un « Margaux » peut donc être un premier grand cru… ou un simple vin de la commune.',
    highlight: 'Le classement de 1855 ne concerne que Médoc (et Haut-Brion en Graves) + Sauternes.',
    tip: 'Pomerol n\'a jamais été classé — et produit certains des vins les plus chers (Pétrus). Retiens : l\'absence de classement ne veut pas dire absence de prestige.',
  },
  capitalQcm: {
    question: 'Quelle ville est la capitale viticole de la Gironde ?',
    choices: [{ id: 'a', label: 'Pauillac' }, { id: 'b', label: 'Bordeaux' }, { id: 'c', label: 'Libourne' }, { id: 'd', label: 'Margaux' }],
    correctId: 'b',
    explanation: 'Bordeaux est la capitale — et son port a fait le vignoble : les Anglais venaient y charger le « claret » dès le XIIe siècle, après le mariage d\'Aliénor d\'Aquitaine avec Henri II d\'Angleterre. Libourne est le cœur de la rive droite (le port des vins de Saint-Émilion et Pomerol). Pauillac et Margaux sont des appellations communales du Médoc, pas des villes majeures.',
  },
  historySlide: {
    emoji: '⚓', title: 'Anglais, hollandais, 1855',
    body: 'Le négoce bordelais s\'est construit avec l\'ANGLETERRE (le « claret » des tavernes londoniennes) puis les HOLLANDAIS, qui ont drainé les marais du Médoc au XVIIe siècle — sans eux, pas de grands crus du Médoc, juste des marécages.\n\nEn 1855, Napoléon III demande un classement pour l\'Exposition universelle de Paris : 61 châteaux rouges (Médoc + Haut-Brion, seul invité des Graves) et les Sauternes, avec Yquem seul « Premier Cru Supérieur ». Il n\'a presque pas bougé depuis : une seule promotion, Mouton Rothschild en 1973, arrachée par le baron Philippe de Rothschild après des décennies de lobbying et son slogan « Premier ne puis, second ne daigne, Mouton suis ».\n\nSaint-Émilion a créé son propre classement en 1955, révisé environ tous les dix ans — il bouge, lui, et fait parfois polémique quand des châteaux sont déclassés.',
    highlight: 'Classement de 1855 · quasi inchangé · Mouton promu 1er Cru en 1973',
    tip: 'Saint-Émilion a son propre classement, révisable. Pomerol n\'en a pas. Au magasin, « classé 1855 » ne concerne donc que le Médoc, les Graves (Haut-Brion) et Sauternes.',
  },
  historySort: [
    { id: 'h1', statement: 'Le classement de 1855 classe aussi Saint-Émilion et Pomerol.', isTrue: false, explanation: 'FAUX. 1855 = Médoc + Haut-Brion + Sauternes. Saint-Émilion a son classement à part (créé en 1955, révisable). Pomerol n\'en a aucun — ce qui ne l\'empêche pas d\'abriter Pétrus.' },
    { id: 'h2', statement: 'Château Mouton Rothschild a été promu Premier Cru en 1973.', isTrue: true, explanation: 'VRAI. Unique changement majeur du classement rouge de 1855, obtenu par le baron Philippe de Rothschild. Les étiquettes d\'artiste de Mouton (un peintre différent chaque année) en font aussi un objet de collection.' },
    { id: 'h3', statement: 'Les Hollandais ont contribué à drainer le Médoc.', isTrue: true, explanation: 'VRAI. Au XVIIe siècle, des ingénieurs hollandais ont drainé les marais du Médoc, rendant ces graves plantables à grande échelle. Sans ce drainage, pas de Lafite ni de Latour.' },
    { id: 'h4', statement: 'Pétrus est un Premier Grand Cru classé 1855.', isTrue: false, explanation: 'FAUX. Pétrus est à Pomerol, non classé en 1855 — et c\'est pourtant l\'un des vins les plus chers du monde (plusieurs milliers d\'euros la bouteille). Le classement n\'est pas le prix.' },
  ],
  historyFill: {
    instruction: 'Complète.',
    sentence: 'Le classement des châteaux du Médoc date de ___.',
    options: ['1789', '1855', '1945', '1973'],
    correctAnswer: '1855',
    explanation: '1855, pour l\'Exposition universelle de Paris, à la demande de Napoléon III. Les courtiers de l\'époque ont classé selon… les prix pratiqués : le rang reflétait la réputation commerciale, pas une dégustation officielle.',
  },
  cepagesSlide: {
    emoji: '🍇', title: 'L\'art de l\'assemblage',
    body: '🔴 CABERNET SAUVIGNON — structure, cassis, parfois poivron, tanins fermes qui demandent des années. Roi de la rive gauche.\n🔴 MERLOT — rondeur, prune, velours, accessible plus jeune. Roi de la rive droite (Pétrus est presque 100 % Merlot).\n🔴 CABERNET FRANC — fraîcheur, violette, finesse (Cheval Blanc lui doit beaucoup).\n🔴 PETIT VERDOT — épice, couleur, en appoint.\n⚪ SAUVIGNON + SÉMILLON — les blancs secs de Graves et Pessac-Léognan, nerveux puis miellés avec l\'âge ; botrytisés, ils donnent Sauternes.\n\nUn grand Bordeaux, c\'est un assemblage : le Cabernet apporte le squelette, le Merlot la chair. Le pourcentage varie chaque année selon la météo — d\'où l\'effet millésime : les années chaudes et sèches donnent des vins plus opulents et chers.',
    highlight: 'Bordeaux = assemblage. Rarement un cépage seul.',
    tip: 'Un Pauillac typique est dominé Cabernet. Un Pomerol est dominé Merlot. Accord simple : rive gauche + agneau ou entrecôte ; rive droite + volaille rôtie ou magret.',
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
    explanation: 'Les graves du Médoc se réchauffent au soleil et drainent l\'eau : le Cabernet, tardif, y mûrit complètement. À Pomerol, les argiles plus froides retiennent l\'eau : le Merlot, plus précoce, y est plus à l\'aise. Mais rien n\'est exclusif : le Merlot existe aussi à gauche, en complément pour la rondeur — tout est question de proportion.',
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
    explanation: 'Le Cabernet Sauvignon est le cépage de structure du Médoc : cassis, parfois poivron si un peu vert, tanins qui demandent du temps. Pour l\'apprivoiser sans attendre vingt ans, vise un Cru Bourgeois du Médoc d\'une dizaine d\'années, ou le second vin d\'un grand cru.',
  },
  appellationSlide: {
    emoji: '🏆', title: 'Lire une étiquette bordelaise',
    body: 'On nomme le CHÂTEAU et l\'APPELLATION, rarement le cépage — c\'est l\'inverse de l\'Alsace.\n\nHiérarchie du Médoc : Médoc < Haut-Médoc < appellation COMMUNALE (Pauillac, Margaux, Saint-Julien, Saint-Estèphe). Plus c\'est précis, plus c\'est exigeant… et cher.\n\n1855 : 1er, 2e, 3e, 4e, 5e crus classés. Cru Bourgeois = une AUTRE échelle, dans le Médoc, avec ses propres crus (souvent d\'excellents rapports qualité-prix).\n\nPièges d\'étiquette : « Grand vin » n\'est pas un niveau officiel — c\'est souvent le premier vin du château. Le SECOND vin (même propriété, autre étiquette) offre le style de la maison pour une fraction du prix. Et « mis en bouteille au château » reste un vrai gage : le vin n\'a pas voyagé en vrac.',
    highlight: 'Le nom du château + l\'AOC en disent plus que le cépage.',
    tip: 'Au restaurant, un Haut-Médoc Cru Bourgeois ou un Saint-Émilion Grand Cru te régalera pour 2 à 3 fois moins cher qu\'un classé 1855. Cherche les appellations satellites (Montagne-Saint-Émilion, Haut-Médoc) pour le rapport qualité-prix.',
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
    explanation: 'Cru Bourgeois est un classement / label distinct du Médoc, pas une marche de 1855. Yquem, lui, est le seul Premier Cru Supérieur… en Sauternes. Un Cru Bourgeois comme Sociando-Mallet ou Chasse-Spleen rivalise souvent avec des crus classés, pour bien moins cher.',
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
    explanation: 'Cinq : Lafite, Latour, Margaux, Haut-Brion, et Mouton depuis 1973. 61 est le total des rouges classés. Retiens le moyen mnémotechnique : trois sont à Pauillac et Margaux (rive gauche pure), un seul est hors Médoc (Haut-Brion, en Graves).',
  },
  maisonsSlide: {
    emoji: '🏰', title: 'Châteaux à connaître',
    body: '1. CH. MARGAUX — l\'élégance même, appellation Margaux. 2. CH. LATOUR — la puissance, Pauillac, avec sa tour historique. 3. CH. HAUT-BRION — en Graves (Pessac-Léognan), seul non-Médoc classé en 1855 pour les rouges ; il produit aussi un grand blanc.\n\nCôté rive droite : Pétrus (Pomerol, Merlot de légende), Ausone et Cheval Blanc (Saint-Émilion).\n\nLe « château » bordelais est une marque de propriété, pas forcément un château fort — certains sont de simples chartreuses. Ce qui compte : le terroir, l\'équipe, la régularité. Les primeurs (achat du vin en barrique, livré deux ans plus tard) font les prix… et les spéculations.',
    highlight: 'Haut-Brion est en Graves, pas dans le Médoc — déjà 1er Cru en 1855.',
    tip: 'Pour goûter l\'esprit d\'un grand sans te ruiner, cherche son SECOND vin : même savoir-faire, vignes plus jeunes, prix divisé par 3 ou 4.',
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
    explanation: 'Cheval Blanc est à Saint-Émilion (Premier Grand Cru Classé A dans le classement local, aujourd\'hui retiré de ce classement à sa demande), pas dans la liste 1855. Il est majoritairement Cabernet Franc — rare à Bordeaux — d\'où sa violette si particulière. Accord de rêve : agneau de Pauillac ou pigeon rôti.',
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
    explanation: 'Pomerol = terroir d\'argile, Merlot roi. Le Cabernet Franc peut compléter (Pétrus est presque 100 % Merlot). En bouche : prune, velours, truffe avec l\'âge. Accord : volaille rôtie, magret, ris de veau.',
  },
  testSort: [
    { id: 't1', statement: 'La rive gauche de Bordeaux est le royaume historique du Cabernet Sauvignon.', isTrue: true, explanation: 'VRAI. Médoc et Graves : graves, Cabernet. Retiens le repère palais : cassis + structure = rive gauche.' },
    { id: 't2', statement: 'Tous les grands Bordeaux indiquent le cépage sur l\'étiquette, comme en Alsace.', isTrue: false, explanation: 'FAUX. On vend le château et l\'appellation, pas le cépage. Pour connaître l\'assemblage, cherche la contre-étiquette ou le site du château.' },
    { id: 't3', statement: 'Le Sauternes est un vin liquoreux aidé par la pourriture noble.', isTrue: true, explanation: 'VRAI. Botrytis cinerea concentre sucre et arômes : abricot, miel, safran. Accord magique : foie gras, roquefort, ou… un simple poulet rôti aux épices.' },
    { id: 't4', statement: 'Libourne est la capitale du Médoc.', isTrue: false, explanation: 'FAUX. Libourne = rive droite (vins de Saint-Émilion et Pomerol). Le Médoc est rive gauche, au nord-ouest de Bordeaux.' },
    { id: 't5', statement: 'Cru Bourgeois et Cru classé 1855 sont la même hiérarchie.', isTrue: false, explanation: 'FAUX. Deux systèmes différents dans le Médoc. Un Cru Bourgeois comme Sociando-Mallet ou Poujeaux offre souvent le meilleur rapport qualité-prix de la rive gauche.' },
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
    explanation: 'Sémillon (rondeur, prend la pourriture noble) et Sauvignon (fraîcheur), parfois Muscadelle (parfum). Pour découvrir sans te ruiner, un Barsac ou un petit Sauternes de seconde zone offre 80 % du plaisir d\'Yquem pour une fraction du prix.',
  },
});

_BORDEAUX_BASE.modules[4].activities.push({
  type: 'slide',
  id: 'bx_s7',
  emoji: '🍷',
  title: 'Bouteilles repères : goûte pour comprendre',
  body: 'ACCESSIBLE — Mouton Cadet Bordeaux rouge (en supermarché, autour d\'une dizaine d\'euros) : un bordeaux souple et fruité, dominé Merlot. Il t\'apprend le « parler » bordelais de base : fruit noir, rondeur, tanins fondus. Parfait avec un burger ou des pâtes bolognaises.\n\nPRESTIGE — Château Lynch-Bages, Pauillac 5e Cru classé (de l\'ordre d\'une centaine d\'euros et plus) : le Cabernet de Pauillac dans toute sa splendeur — cassis, cèdre, puissance qui s\'affine en dix ans et plus. Il t\'apprend ce qu\'est la garde : goûte-le jeune puis imagine-le vieux.\n\nBonus malin : le second vin d\'un grand cru (même maison, autre étiquette) ou un Cru Bourgeois du Haut-Médoc comme Château Sociando-Mallet (quelques dizaines d\'euros) t\'offrent le style rive gauche sans le prix du classé.',
  highlight: '1 souple pour le fruit · 1 Pauillac pour la garde',
  tip: 'Carafe un jeune Bordeaux une heure avant de le servir : il s\'ouvre et s\'adoucit. Les vieux millésimes, eux, se servent délicatement, sans carafe brutale.',
});

_BORDEAUX_BASE.modules[5].activities.push({
  type: 'qcm',
  id: 'bx_q7',
  question: 'Au restaurant, on te propose un « second vin » d\'un grand cru classé à moitié prix du premier. Que faire ?',
  choices: [
    { id: 'a', label: 'Refuser : ce n\'est pas un vrai vin du château' },
    { id: 'b', label: 'Accepter : même savoir-faire, buvable plus jeune, souvent bon plan' },
    { id: 'c', label: 'Exiger un Cru Bourgeois à la place, toujours supérieur' },
    { id: 'd', label: 'Choisir un Sauternes à la place pour le même repas' },
  ],
  correctId: 'b',
  explanation: 'Le second vin vient de la même propriété (vignes plus jeunes, lots écartés du grand vin) : il porte le style de la maison, se boit plus tôt et coûte 3 à 4 fois moins cher. C\'est souvent le meilleur rapport prestige-plaisir de la carte. Le Cru Bourgeois (choix c) est un autre bon plan, mais pas « toujours supérieur ».',
});

export const BORDEAUX_COURSE: Course = _BORDEAUX_BASE;
