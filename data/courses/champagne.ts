import { buildRegionCourse } from '@/data/courses/buildRegionCourse';
import type { Course } from '@/data/courseTypes';

const _CHAMPAGNE_BASE = buildRegionCourse({
  id: 'champagne', title: 'Champagne', color: '#B8960C', p: 'ch',
  geoSlide: {
    emoji: '🗺️', title: 'Champagne, où ça ?',
    body: 'Au nord-est de la France, autour de Reims et Épernay. C\'est l\'un des vignobles les plus septentrionaux du pays : climat frais, raisins acides et peu sucrés — parfaits pour une base de vin effervescent, mais trop verts pour des rouges tranquilles puissants.\n\nLe secret du sol : la CRAIE. Cette roche blanche stocke l\'eau et la restitue à la vigne, et reflète la lumière. À Reims, des kilomètres de crayères (anciennes carrières de craie) servent aujourd\'hui de caves fraîches aux grandes maisons — certaines se visitent.\n\nChiffre à retenir : environ 34 000 hectares pour tout le Champagne, soit un vignoble modeste… qui vend plus de 300 millions de bouteilles par an dans le monde.',
    highlight: 'Reims + Épernay = les deux capitales',
    tip: 'Plus au nord, la vigne mûrit trop peu pour des rouges tranquilles puissants — parfait pour la base de Champagne. Seul le nom « Champagne » est protégé : un effervescent d\'ailleurs, même en méthode traditionnelle, n\'a pas le droit à ce nom.',
  },
  mapCorrectId: 'champagne',
  mapExplanation: 'La Champagne viticole est au nord-est, au-dessus de la Bourgogne. Reims est célèbre pour sa cathédrale du sacre des rois de France — et ses caves de craie. Épernay et son avenue de Champagne concentrent les grandes maisons.',
  zonesSlide: {
    emoji: '📍', title: 'Quatre zones clés',
    body: '1️⃣ MONTAGNE DE REIMS — Pinot Noir de structure (Verzy, Verzenay, Ambonnay).\n2️⃣ VALLÉE DE LA MARNE — Meunier du fruit et de la souplesse.\n3️⃣ CÔTE DES BLANCS — Chardonnay de finesse, sur craie pure (Avize, Cramant, Le Mesnil-sur-Oger) : ici naissent les blancs de blancs.\n4️⃣ CÔTE DES BAR (Aube) — Pinot Noir plus méridional, près de Chablis ; viviers de vignerons indépendants.\n\nUn Champagne « normal » assemble souvent les trois cépages et plusieurs villages : c\'est l\'art du chef de cave. Un blanc de blancs = 100 % Chardonnay. Un blanc de noirs = Pinot Noir et/ou Meunier vinifiés en blanc (pressurage rapide, sans macération).',
    highlight: 'Trois cépages, quatre terroirs, un vin d\'assemblage.',
    tip: 'Un blanc de blancs = 100 % Chardonnay. Un blanc de noirs = Pinot Noir et/ou Meunier. Au magasin, ces mentions annoncent déjà le style : tension d\'un côté, corps de l\'autre.',
  },
  capitalQcm: {
    question: 'Quelle ville abrite de nombreuses grandes maisons et une cathédrale du sacre ?',
    choices: [{ id: 'a', label: 'Dijon' }, { id: 'b', label: 'Reims' }, { id: 'c', label: 'Beaune' }, { id: 'd', label: 'Colmar' }],
    correctId: 'b',
    explanation: 'Reims : cathédrale du sacre des rois et sièges de maisons comme Veuve Clicquot, Taittinger ou Ruinart (la plus ancienne, fondée en 1729). Épernay, sur l\'avenue de Champagne, est l\'autre pôle (Moët & Chandon, Perrier-Jouët…). Anecdote : les crayères de Reims, creusées par les Gallo-Romains, gardent les bouteilles à température constante.',
  },
  historySlide: {
    emoji: '🍾', title: 'Méthode traditionnelle',
    body: 'Le vin de base est vinifié tranquille et très acide, assemblé — souvent plusieurs années et plusieurs crus grâce aux VINS DE RÉSERVE — puis tiré en bouteille avec la liqueur de tirage (sucre + levures). La PRISE DE MOUSSE, seconde fermentation en bouteille, crée le CO₂ et les bulles.\n\nVient ensuite le temps : minimum 15 mois sur lattes pour un non millésimé, 3 ans pour un millésimé — les grandes maisons vont bien au-delà. Puis REMUAGE (rassembler le dépôt au goulot), DÉGORGEMENT (expulser le dépôt) et liqueur d\'expédition : c\'est le DOSAGE qui fixe extra-brut, brut, sec, demi-sec…\n\nDeux noms à connaître : Dom Pérignon, moine de Hautvillers, a perfectionné l\'assemblage et le pressurage (il n\'a pas « inventé » les bulles à lui seul) ; la veuve Clicquot a inventé la TABLE DE REMUAGE en 1816, qui a rendu le Champagne limpide et industrialisable.',
    highlight: 'Les bulles naissent d\'une 2e fermentation EN BOUTEILLE.',
    tip: 'Dom Pérignon a amélioré des pratiques ; il n\'a pas « inventé » la bulle à lui seul. Et un non millésimé n\'est pas un sous-vin : c\'est la signature de la maison, recréée chaque année.',
  },
  historySort: [
    { id: 'h1', statement: 'Le Champagne brut ne contient aucun sucre résiduel.', isTrue: false, explanation: 'FAUX. Le brut autorise jusqu\'à 12 g/L de dosage — un morceau de sucre fait environ 5 g ! Extra-brut (0-6 g) et brut nature (0-3 g) sont plus secs. Piège classique à l\'apéro : un « brut » reste parfois légèrement sucré.' },
    { id: 'h2', statement: 'La prise de mousse se fait en bouteille dans la méthode traditionnelle.', isTrue: true, explanation: 'VRAI. C\'est la signature champenoise (et des crémants). La méthode Charmat (cuve close, comme beaucoup de Prosecco) est plus rapide et donne des bulles plus simples.' },
    { id: 'h3', statement: 'Un Champagne non millésimé est forcément de mauvaise qualité.', isTrue: false, explanation: 'FAUX. Le NV (non vintage) est l\'art de l\'assemblage : le chef de cave mélange années et crus pour recréer le style de la maison. Les vins de réserve apportent la constance. Beaucoup de NV de vignerons surpassent des millésimés de marques.' },
    { id: 'h4', statement: 'Le Meunier est l\'un des trois cépages principaux.', isTrue: true, explanation: 'VRAI. Avec Pinot Noir et Chardonnay. Le Meunier, roi de la vallée de la Marne, donne le fruit et la rondeur qui rendent le NV si aimable jeune. (Il existe aussi quatre cépages rares et historiques : Arbane, Petit Meslier, Pinot Blanc et Pinot Gris.)' },
  ],
  historyFill: {
    instruction: 'Complète.',
    sentence: 'La seconde fermentation en bouteille s\'appelle la ___.',
    options: ['chaptalisation', 'prise de mousse', 'macération', 'floraison'],
    correctAnswer: 'prise de mousse',
    explanation: 'C\'est elle qui crée CO₂ et fines bulles — puis le vin vieillit « sur lattes », sur ses lies, ce qui donne les notes de brioche. Plus ce temps est long, plus le Champagne gagne en complexité.',
  },
  cepagesSlide: {
    emoji: '🍇', title: 'Noir, blanc, Meunier',
    body: '🔴 PINOT NOIR — structure, fruits rouges, Montagne de Reims et Côte des Bar.\n⚫ MEUNIER — souplesse, fruit immédiat, Vallée de la Marne ; le plus planté des trois, souvent sous-estimé.\n⚪ CHARDONNAY — finesse, agrumes, craie, Côte des Blancs ; l\'âme des blancs de blancs.\n\nOn peut faire un vin BLANC avec des raisins NOIRS : il suffit de presser vite, sans laisser les peaux colorer le jus. C\'est tout l\'art du blanc de noirs : une robe or et souvent plus de corps.\n\nLe ROSÉ de Champagne a une particularité unique en France : il peut se faire par ASSEMBLAGE d\'un vin rouge champenois avec du blanc (rosé d\'assemblage), en plus de la saignée.',
    highlight: 'On peut faire un blanc avec des raisins noirs : pressurage rapide.',
    tip: 'Blanc de noirs = robe or, parfois plus de corps. Accord : blanc de blancs + huîtres ou sushi ; blanc de noirs + volaille rôtie ou comté affiné.',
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
    explanation: 'Raisins noirs, jus clair pressé vite, vin blanc (ou parfois teinté) effervescent. En bouche : souvent plus vineux et charpenté qu\'un blanc de blancs — essaie-le sur un poulet rôti ou un comté de 18 mois, tu comprendras.',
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
    explanation: 'Le blanc de blancs met en avant le Chardonnay : agrumes, craie, tension. La Côte des Blancs (Avize, Cramant, Le Mesnil-sur-Oger) en est le berceau. Accord roi : huîtres, fruits de mer, chèvre frais.',
  },
  appellationSlide: {
    emoji: '🏆', title: 'Lire une bouteille',
    body: 'L\'AOC Champagne est unique et son nom est ultra-protégé dans le monde entier. Sur l\'étiquette, repère :\n\n— Le DOSAGE : Brut Nature, Extra-Brut, Brut (le plus courant, jusqu\'à 12 g/L), Sec, Demi-sec… « Brut » ne veut PAS dire zéro sucre !\n— Le MILLÉSIME : une seule année, déclaré seulement les grandes années. Sinon c\'est un NV (assemblage d\'années).\n— GRAND CRU / PREMIER CRU : ici ce sont des COMMUNES classées (17 Grands Crus comme Ambonnay ou Le Mesnil, une quarantaine de Premiers Crus), pas une pyramide de parcelles comme en Bourgogne.\n— Le STATUT : NM = négociant-manipulant (maison qui achète raisins/vins), RM = récoltant-manipulant (vigneron qui vinifie sa récolte), CM = coopérative.\n\nPiège de magasin : un « Champagne » à prix cassé en grande surface est souvent un NM d\'entrée de gamme ; un RM de la Côte des Bar au même prix offre souvent plus de caractère.',
    highlight: 'NM = négociant-manipulant · RM = récoltant-manipulant',
    tip: 'Les RM sont des vignerons qui vinifient leur récolte. Les NM assemblent souvent beaucoup de crus. Pour découvrir le terroir, goûte un RM ; pour le style constant, un grand NM.',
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
    explanation: 'RM = le vigneron élabore le Champagne à partir de ses propres raisins — souvent un vin de terroir, parfois un seul village. NM = maison qui achète raisins ou vins. CM = coopérative-manipulant. Ces lettres sont en petit sur la contre-étiquette : apprends à les chercher.',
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
    explanation: 'Le millésime est une déclaration qualitative (seulement les belles années), pas un type de producteur ni un dosage : un millésimé peut être brut, extra-brut ou autre, NM ou RM. Et il dort au minimum 3 ans sur lattes — d\'où ses notes de brioche et de miel.',
  },
  maisonsSlide: {
    emoji: '🏰', title: 'Maisons de légende',
    body: '1. MOËT & CHANDON — le volume mondial, l\'Impérial, et sa cuvée prestige Dom Pérignon (toujours millésimée, assemblage de grands et premiers crus).\n2. VEUVE CLICQUOT — la Veuve et son étiquette orange ; Barbe-Nicole Clicquot a inventé la table de remuage en 1816 et conquis la Russie des tsars.\n3. KRUG — fermentation en petits fûts de chêne, assemblage vertigineux de dizaines de vins, Grande Cuvée non millésimée au sommet et Clos du Mesnil (blanc de blancs d\'un seul mur de village).\n\nUne CUVÉE PRESTIGE n\'est pas une AOC différente — c\'est le haut de gamme de la maison (Dom Pérignon, Cristal de Roederer, Comtes de Champagne de Taittinger). À côté, les vignerons (RM) comme Jacques Selosse ou Egly-Ouriet montrent l\'autre visage : le Champagne de terroir.',
    highlight: 'Une cuvée prestige n\'est pas une AOC différente — c\'est le haut de gamme de la maison.',
    tip: 'Dom Pérignon est une cuvée de Moët, toujours millésimée. Ne la sers pas glaciale : 10-12 °C révèlent ses arômes.',
  },
  maisonsPair: {
    instruction: 'Associe.',
    pairs: [
      { id: 'm1', left: 'Veuve Clicquot', right: 'Label orange, table de remuage' },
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
    explanation: 'C\'est une marque / cuvée prestige de Moët & Chandon, toujours millésimée — pas une appellation à part. Elle porte le nom du moine de Hautvillers qui a perfectionné l\'assemblage champenois au tournant du XVIIIe siècle.',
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
    explanation: 'Méthode traditionnelle = prise de mousse en bouteille, puis vieillissement sur lattes. L\'ajout de gaz est interdit en Champagne ; la cuve close, c\'est pour d\'autres effervescents (beaucoup de Prosecco). D\'où la finesse des bulles champenoises.',
  },
  testSort: [
    { id: 't1', statement: 'Le Chardonnay est le seul cépage autorisé en Champagne.', isTrue: false, explanation: 'FAUX. Pinot Noir, Meunier et Chardonnay — plus quatre cépages historiques très rares (Arbane, Petit Meslier…). Le Meunier est même le plus planté.' },
    { id: 't2', statement: 'Épernay et Reims sont les deux pôles des grandes maisons.', isTrue: true, explanation: 'VRAI. Reims et ses crayères, Épernay et son avenue de Champagne (un kilomètre de caves sous la rue). Les deux se visitent : prévois un pull, il fait frais sous terre.' },
    { id: 't3', statement: 'Un extra-brut est plus sucré qu\'un demi-sec.', isTrue: false, explanation: 'FAUX. C\'est l\'inverse : extra-brut (0-6 g/L) est très sec, demi-sec (32-50 g/L) est nettement doux — parfait avec un dessert aux fruits, à l\'ancienne.' },
    { id: 't4', statement: 'Le remuage rassemble le dépôt vers le goulot avant dégorgement.', isTrue: true, explanation: 'VRAI. Les bouteilles tête en bas sur pupitres (ou gyropalettes aujourd\'hui), tournées chaque jour — geste inventé par la veuve Clicquot en 1816.' },
    { id: 't5', statement: 'Le Champagne rosé peut se faire par assemblage d\'un vin rouge de la région.', isTrue: true, explanation: 'VRAI. Spécificité champenoise : le rosé d\'assemblage est autorisé (interdit ailleurs pour les tranquilles AOC). Accord : fraises, jambon cru, cuisine légèrement épicée.' },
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
    explanation: 'Craie pure, Chardonnay, blancs de blancs de référence (Avize, Cramant, Le Mesnil-sur-Oger). Pour goûter la craie à prix doux, un blanc de blancs de coopérative du Mesnil offre une belle entrée en matière.',
  },
});

_CHAMPAGNE_BASE.modules[4].activities.push({
  type: 'slide',
  id: 'ch_s7',
  emoji: '🍷',
  title: 'Bouteilles repères : goûte pour comprendre',
  body: 'ACCESSIBLE — Nicolas Feuillatte Brut (coopérative, en supermarché, autour d\'une vingtaine d\'euros) : le NV classique — pomme, agrumes, bulles nettes. Il t\'apprend le style « maison » : régularité, fraîcheur, apéro universel. Sers-le à 8-10 °C avec des gougères.\n\nPRESTIGE — Krug Grande Cuvée (de l\'ordre de 150-250 €) ou Dom Pérignon (même ordre de grandeur) : assemblage de dizaines de vins, élevage long, notes de brioche, miel, agrumes confits. Ils t\'apprennent ce que le temps sur lattes change : compare avec le NV d\'entrée de gamme, l\'écart, c\'est la patience.\n\nPiste vigneronne : un RM de la Côte des Bar (100 % Pinot Noir ou Meunier) au prix d\'un grand NM t\'offre le visage terroir du Champagne — plus vineux, plus franc.',
  highlight: '1 NV pour le style · 1 prestige pour le temps',
  tip: 'Oublie la coupe : sers le Champagne dans un verre à vin blanc, assez grand. La coupe fait fuir les bulles et écrase les arômes.',
});

_CHAMPAGNE_BASE.modules[5].activities.push({
  type: 'qcm',
  id: 'ch_q7',
  question: 'Sur une carte, tu hésites entre un « Brut » et un « Extra-Brut » pour un convive qui déteste le sucre. Que choisir ?',
  choices: [
    { id: 'a', label: 'Le Brut : brut veut dire zéro sucre' },
    { id: 'b', label: 'L\'Extra-Brut : dosage plus faible, vin plus sec' },
    { id: 'c', label: 'Le Demi-sec : le plus prestigieux' },
    { id: 'd', label: 'Peu importe, le dosage ne change rien' },
  ],
  correctId: 'b',
  explanation: 'Brut = jusqu\'à 12 g/L de sucre dosé, Extra-Brut = 0 à 6 g/L. Pour un palais qui déteste le sucre, l\'extra-brut (ou brut nature) est le choix sûr. Le demi-sec (32-50 g/L) est nettement doux : garde-le pour les desserts.',
});

export const CHAMPAGNE_COURSE: Course = _CHAMPAGNE_BASE;
