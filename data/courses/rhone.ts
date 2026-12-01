import { buildRegionCourse } from '@/data/courses/buildRegionCourse';
import type { Course } from '@/data/courseTypes';

const _RHONE_BASE = buildRegionCourse({
  id: 'rhone', title: 'Vallée du Rhône', color: '#C44B00', p: 'rh',
  geoSlide: {
    emoji: '🗺️', title: 'Un fleuve, deux vignobles',
    body: 'Du nord (Vienne, Ampuis) au sud (Avignon, Châteauneuf-du-Pape), la vallée suit le Rhône sur 200 km. Le RHÔNE NORD est étroit, en coteaux de granite abrupts qui regardent le soleil — tout se fait à la main, les rendements sont faibles. Le RHÔNE SUD s\'élargit en plateau de galets roulés et en garrigue, sous climat méditerranéen, avec le MISTRAL qui assèche et assainit la vigne.\n\nDeux climats, deux cépages-rois : Syrah au nord, Grenache au sud. Une image : au nord, la vigne s\'accroche à la pente ; au sud, elle chauffe les galets qui restituent la chaleur la nuit.\n\nChiffre utile : le Rhône produit l\'essentiel de ses volumes au sud (Côtes du Rhône), et l\'essentiel de sa légende au nord et dans ses crus (Hermitage, Côte-Rôtie, Châteauneuf).',
    highlight: 'Nord = Syrah · Sud = Grenache (et assemblage)',
    tip: 'Condrieu (Viognier) est au nord. Châteauneuf-du-Pape est au sud. Au restaurant : nord = fraîcheur et poivre, sud = soleil et rondeur.',
  },
  mapCorrectId: 'rhone',
  mapExplanation: 'La vallée du Rhône descend de Lyon vers la Méditerranée, à l\'est du Massif central. Le nord (Vienne) est continental, le sud (Avignon) méditerranéen : tout le cours — et les goûts — suivent cette descente.',
  zonesSlide: {
    emoji: '📍', title: 'Nord vs Sud',
    body: 'NORD : Côte-Rôtie, Condrieu, Saint-Joseph, Hermitage, Crozes-Hermitage, Cornas, Saint-Péray — des crus de COTEAUX, souvent en terrasses, Syrah et Viognier.\nSUD : Côtes du Rhône, Côtes du Rhône Villages, Gigondas, Vacqueyras, Tavel, Lirac, Châteauneuf-du-Pape — des crus de PLATEAUX et de garrigue, Grenache en chef.\n\nL\'Hermitage est une petite COLLINE (140 hectares environ). Châteauneuf est un vaste PLATEAU de galets roulés (plus de 3 000 hectares). Ne confonds pas l\'échelle : l\'un est un jardin, l\'autre une plaine.\n\nTavel est une AOC de ROSÉS de gastronomie (gourmands, structurés), pas un simple rosé de piscine — avec un gigot ou une bouillabaisse, il surprend.',
    highlight: 'L\'Hermitage est une colline. Châteauneuf est un plateau de galets.',
    tip: 'Tavel est une AOC de rosés de gastronomie, pas un simple rosé de piscine. Et Crozes-Hermitage (vaste) n\'est pas l\'Hermitage (colline) : les prix — et la garde — n\'ont rien à voir.',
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
    explanation: 'Au sud, près d\'Avignon : les papes, exilés d\'Italie au XIVe siècle (1309-1377), y firent planter la vigne — d\'où le nom et la clef papale sur les bouteilles. Galets roulés, mistral, Grenache : le décor du sud en résumé.',
  },
  historySlide: {
    emoji: '⛪', title: 'Papes, côte rôtie, AOC',
    body: 'Les PAPES à Avignon (XIVe siècle) ont poussé le vignoble du Comtat : Jean XXII fait construire le château, et Châteauneuf devient le vin des papes. Côte-Rôtie, elle, porte bien son nom : la « côte rôtie » au soleil, en coteaux bruns et blonds si pentus que tout s\'y fait à dos d\'homme.\n\nL\'Hermitage porte la marque d\'un chevalier qui s\'y serait retiré en ermite au XIIIe siècle — la chapelle domine toujours la colline.\n\nEt Châteauneuf a été PIONNIER des règles AOC : dès les années 1920-1930, le baron Le Roy y impose délimitation, cépages et rendements — le modèle qui inspirera toutes les AOC françaises en 1935.',
    highlight: 'Jusqu\'à 13 cépages autorisés à Châteauneuf-du-Pape.',
    tip: 'Beaucoup de CDP sont surtout Grenache, Syrah, Mourvèdre (GSM). Les 10 autres cépages (dont des blancs !) sont l\'épice du palais pontifical.',
  },
  historySort: [
    { id: 'h1', statement: 'La Syrah est le cépage rouge du Rhône Nord.', isTrue: true, explanation: 'VRAI. Côte-Rôtie, Hermitage, Cornas = Syrah — avec une coquetterie : en Côte-Rôtie, on peut co-fermenter un peu de Viognier blanc (jusqu\'à 20 %) pour la finesse et les parfums.' },
    { id: 'h2', statement: 'Condrieu est une AOC de Syrah tannique.', isTrue: false, explanation: 'FAUX. Condrieu = VIOGNIER blanc : abricot, violette, gras. Le Viognier a failli disparaître dans les années 1960 (quelques dizaines d\'hectares) avant sa renaissance mondiale.' },
    { id: 'h3', statement: 'Châteauneuf-du-Pape peut assembler jusqu\'à 13 cépages.', isTrue: true, explanation: 'VRAI. Grenache, Syrah, Mourvèdre… plus Cinsault, Counoise, et même des blancs (Clairette, Roussanne). En pratique, le GSM domine — mais les vieux domaines jouent encore la complexité des 13.' },
    { id: 'h4', statement: 'Tavel est une AOC de vins blancs liquoreux.', isTrue: false, explanation: 'FAUX. Tavel = ROSÉS de gastronomie, structurés, qui se gardent même quelques années. Essaie-le sur un agneau ou une cuisine épicée : il tient tête aux rouges légers.' },
  ],
  historyFill: {
    instruction: 'Complète.',
    sentence: 'Le cépage blanc mythique de Condrieu est le ___.',
    options: ['Chardonnay', 'Viognier', 'Riesling', 'Chenin'],
    correctAnswer: 'Viognier',
    explanation: 'Abricot, violette, gras — un blanc de gourmandise. AOC Condrieu et, tout à côté, le minuscule Château-Grillet (quelques hectares en monopole). Accord : homard, volaille à la crème, fromages doux.',
  },
  cepagesSlide: {
    emoji: '🍇', title: 'Syrah, Grenache, Mourvèdre',
    body: '🔴 SYRAH — poivre noir, violette, olive, bacon ; la reine du nord, fraîche et racée.\n🔴 GRENACHE — alcool, cerise, garrigue, soleil ; le roi du sud, généreux et chaleureux.\n🔴 MOURVÈDRE — structure, cuir, gibier ; le troisième homme du GSM, qui aime vieillir.\n⚪ VIOGNIER (abricot, gras), MARSANNE & ROUSSANNE (pêche, miel, noisette : les blancs d\'Hermitage et de Saint-Péray) — le Rhône blanc mérite autant d\'attention que le rouge.\n\nGSM = Grenache + Syrah + Mourvèdre, la formule du sud : le Grenache apporte le fruit et l\'alcool, la Syrah l\'épice et la couleur, le Mourvèdre la colonne vertébrale.\n\nEn Côte-Rôtie, un peu de Viognier peut être co-fermenté avec la Syrah : cela stabilise la couleur et ajoute du parfum — une exception qui confirme la règle des monocépages du nord.',
    highlight: 'GSM = Grenache + Syrah + Mourvèdre, formule du sud.',
    tip: 'En Côte-Rôtie, un peu de Viognier peut être co-fermenté avec la Syrah. Accords : Syrah du nord + agneau ou gibier ; GSM du sud + daube, tajine, grillades.',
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
    explanation: 'La Syrah septentrionale — poivre, violette, olive noire, fumé — est l\'une des plus grandes expressions du cépage au monde. Au sud, elle passe second couteau derrière le Grenache ; en Australie (sous le nom de Shiraz), elle devient opulente. Même cépage, trois visages.',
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
    explanation: 'Le Grenache aime la chaleur et les galets : cerise, garrigue, alcool généreux. Syrah et Mourvèdre l\'épaulent pour l\'épice et la tenue. Les vieux Grenaches (parfois centenaires) donnent les cuvées les plus profondes — cherche « vieilles vignes » sur l\'étiquette.',
  },
  appellationSlide: {
    emoji: '🏆', title: 'Lire le Rhône',
    body: 'CÔTES DU RHÔNE (le régional, souvent GSM simple et gourmand) < CÔTES DU RHÔNE VILLAGES (villages nommés, plus de caractère) < CRUS (Gigondas, Vacqueyras, Châteauneuf, etc. — chacun son terroir).\nAu nord, presque chaque cru = une identité de COLLINE : Côte-Rôtie, Hermitage, Cornas, Saint-Joseph…\nCrozes-Hermitage est le voisin VASTE et accessible de l\'Hermitage : même secteur, mais plaine et coteaux contre colline mythique — compte 3 à 5 fois moins cher pour découvrir le style.\n\nPiège similaire : Saint-Joseph (vaste, prix doux) contre Cornas (petit, Syrah 100 %, souvent le plus austère du nord — à attendre). Et Côtes du Rhône « Villages » avec nom de village (Séguret, Sablet…) vaut souvent le détour pour quelques euros de plus.',
    highlight: 'Hermitage ≠ Crozes-Hermitage (voisin plus large).',
    tip: 'Cornas = Syrah 100 %, souvent le plus austère du nord. Achète-le pour la cave, bois un Crozes en attendant.',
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
    explanation: 'Gigondas (et Vacqueyras) : Grenache des Dentelles de Montmirail, au pied d\'un cirque calcaire spectaculaire. Souvent la moitié du prix d\'un Châteauneuf pour 80 % du plaisir — le bon plan des amateurs. Accord : gigot, daube, neufchâtel… pardon, fromages corses.',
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
    explanation: 'AOC monopole historique de quelques hectares, en Viognier, enclavée dans Condrieu. Un seul propriétaire, un seul style : abricot, violette, minéralité — et des prix de collection. Le Condrieu voisin offre le même cépage pour bien moins cher.',
  },
  maisonsSlide: {
    emoji: '🏰', title: 'Maisons du Rhône',
    body: '1. E. GUIGAL (Ampuis) — les « LaLaLa » de Côte-Rôtie (La Landonne, La Mouline, La Turque) ont hissé l\'appellation au sommet mondial ; son Côtes du Rhône rouge reste la porte d\'entrée idéale.\n2. M. CHAPOUTIER (Tain-l\'Hermitage) — Hermitage en biodynamie, étiquettes en braille, sélections parcellaires (Le Pavillon, L\'Ermite).\n3. CHÂTEAU DE BEAUCASTEL (famille Perrin, Châteauneuf) — le défenseur des 13 cépages, avec une part rare de Mourvèdre ; son blanc de Roussanne (Vieilles Vignes) est une légende.\n4. DOMAINE DU VIEUX TÉLÉGRAPHE — l\'autre visage du plateau de Châteauneuf, galets et tension.\n\nAu nord, suis les vignerons (Jamet, Juge, Allemand à Cornas) ; au sud, les domaines familiaux offrent les meilleurs rapports qualité-prix.',
    highlight: 'Les « LaLaLa » de Guigal ont hissé Côte-Rôtie au sommet mondial.',
    tip: 'Chapoutier écrit en braille sur beaucoup d\'étiquettes. Pour goûter le nord sans te ruiner, un Crozes-Hermitage de vignerons vaut mieux qu\'un Hermitage au rabais.',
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
    explanation: 'Trio mythique de Côte-Rôtie chez Guigal, issues de trois lieux-dits d\'Ampuis — parmi les Syrah les plus chères et les plus notées du monde (plusieurs centaines d\'euros, garde de plusieurs décennies). La Landonne = puissance, La Mouline = finesse, La Turque = l\'entre-deux.',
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
    explanation: 'C\'est LA clé pour comprendre Syrah vs Grenache : granite frais et pentes au nord, galets chauds et mistral au sud. (Les marais hollandais, c\'était Bordeaux — ne mélange pas les fleuves !)',
  },
  testSort: [
    { id: 't1', statement: 'Cornas est une AOC de Syrah dans le Rhône Nord.', isTrue: true, explanation: 'VRAI. Syrah 100 %, souvent austère jeune — la plus « sauvage » du nord. Oublie-la cinq à dix ans en cave.' },
    { id: 't2', statement: 'Le Viognier est le cépage de Condrieu.', isTrue: true, explanation: 'VRAI. Abricot, violette, gras — failli disparaître dans les années 1960, aujourd\'hui planté dans le monde entier.' },
    { id: 't3', statement: 'Gigondas est dans le Médoc.', isTrue: false, explanation: 'FAUX. Rhône Sud, Dentelles de Montmirail — le « petit Châteauneuf » malin, souvent moitié prix.' },
    { id: 't4', statement: 'Crozes-Hermitage est plus vaste que l\'Hermitage.', isTrue: true, explanation: 'VRAI. L\'Hermitage = une petite colline ; Crozes = la vaste plaine et les coteaux autour. Prix divisés par 3 à 5 : commence par Crozes.' },
    { id: 't5', statement: 'Le Grenache déteste la chaleur.', isTrue: false, explanation: 'FAUX. Il adore le soleil du sud : c\'est lui qui atteint les belles maturités sur les galets de Châteauneuf. Au nord, il ne mûrirait pas — d\'où la Syrah.' },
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
    explanation: 'Trio classique du Rhône Sud — repris dans le Languedoc et jusqu\'en Australie (où on l\'appelle aussi GSM). Dans le verre : fruit du Grenache, épice de la Syrah, structure du Mourvèdre.',
  },
});

_RHONE_BASE.modules[4].activities.push({
  type: 'slide',
  id: 'rh_s7',
  emoji: '🍷',
  title: 'Bouteilles repères : goûte pour comprendre',
  body: 'ACCESSIBLE — E. Guigal Côtes du Rhône rouge (autour d\'une douzaine d\'euros, partout en caviste et supermarché) : le GSM d\'entrée de gamme — cerise, épices, gourmandise. Il t\'apprend l\'accent du sud : fruit solaire, rondeur immédiate. Parfait avec des grillades ou un tajine.\n\nPRESTIGE — Château de Beaucastel, Châteauneuf-du-Pape (de l\'ordre de 80-120 €) : le plateau de galets en majesté — garrigue, cerise noire, longueur, garde de quinze ans et plus. Il t\'apprend ce que « grand sud » veut dire. Entre les deux, un Gigondas (quelques dizaines d\'euros) offre le style Châteauneuf à prix doux.\n\nCôté nord : un Crozes-Hermitage de vignerons (autour d\'une vingtaine d\'euros) t\'initie à la Syrah poivrée avant d\'attaquer un Hermitage ou une Côte-Rôtie.',
  highlight: '1 GSM pour le soleil · 1 Beaucastel pour le sommet',
  tip: 'Carafe les jeunes rouges du sud une heure : ils s\'ouvrent et perdent leur réduction. Les vieux Châteauneuf, eux, se servent avec délicatesse — debout la veille pour décanter le dépôt.',
});

_RHONE_BASE.modules[5].activities.push({
  type: 'qcm',
  id: 'rh_q7',
  question: 'Sur une carte, un « Crozes-Hermitage » est à 45 € et un « Hermitage » à 180 €. Lequel choisir pour découvrir le style sans te tromper ?',
  choices: [
    { id: 'a', label: 'L\'Hermitage : c\'est le même vin, juste mieux noté' },
    { id: 'b', label: 'Le Crozes-Hermitage : style proche, prix doux, buvable plus jeune' },
    { id: 'c', label: 'Ni l\'un ni l\'autre : ce sont des vins du sud' },
    { id: 'd', label: 'L\'Hermitage jeune : à boire dans l\'année pour sa fraîcheur' },
  ],
  correctId: 'b',
  explanation: 'Crozes-Hermitage = le vaste voisin de la colline d\'Hermitage : même secteur, Syrah, style proche en plus accessible — et buvable jeune. L\'Hermitage, lui, est un vin de garde (une décennie et plus) à prix de collection : à réserver aux grandes occasions et aux vieilles bouteilles.',
});

export const RHONE_COURSE: Course = _RHONE_BASE;
