import { buildRegionCourse } from '@/data/courses/buildRegionCourse';
import type { Course } from '@/data/courseTypes';

const _ALSACE_BASE = buildRegionCourse({
  id: 'alsace', title: 'Alsace', color: '#2E7D32', p: 'al',
  geoSlide: {
    emoji: '🗺️', title: 'Alsace, où ça ?',
    body: 'Une fine bande nord-sud entre les Vosges et le Rhin, de Strasbourg à Mulhouse. Les Vosges bloquent les pluies d\'ouest : Colmar est l\'une des villes les plus sèches de France, avec à peine plus de 500 mm de pluie par an. Résultat : raisins sains, maturité solaire et… l\'une des plus belles routes des vins du monde, jalonnée de villages à colombages (Ribeauvillé, Riquewihr, Eguisheim).\n\nOn est à la même latitude que la Champagne, mais le climat est plus continental et lumineux : étés chauds, automnes secs qui permettent les vendanges tardives. Et la mosaïque de sols (granite, calcaire, schiste, grès, volcanique) explique pourquoi chaque Grand Cru a son caractère.',
    highlight: 'Foehn des Vosges = peu de pluie, raisins sains',
    tip: 'On est à la même latitude que la Champagne, avec un climat plus continental et plus sec. Au restaurant, l\'Alsace est l\'amie des cuisines relevées : le Gewurztraminer adore les épices.',
  },
  mapCorrectId: 'alsace',
  mapExplanation: 'L\'Alsace est à l\'est, contre l\'Allemagne. Le Rhin marque la frontière. La Route des vins court sur 170 km de Marlenheim (nord) à Thann (sud) : suis-la du nord au sud et tu traverses tout le vignoble.',
  zonesSlide: {
    emoji: '📍', title: 'Bas-Rhin et Haut-Rhin',
    body: 'Le HAUT-RHIN (sud, autour de Colmar) concentre la majorité des Grands Crus et les villages les plus célèbres : Riquewihr, Hunawihr, Eguisheim, Guebwiller.\nLe BAS-RHIN (nord, autour de Strasbourg) est un peu plus frais, avec de beaux terroirs (Mittelbergheim, Barr, le Frankstein).\n\nLa Route des vins relie les villages du nord au sud — et les 51 Grands Crus sont presque tous des coteaux bien exposés du Haut-Rhin.\n\nRetiens la logique : contrairement à Bordeaux, l\'Alsace affiche le CÉPAGE sur l\'étiquette (Riesling, Gewurztraminer…) ET le lieu-dit pour les Grands Crus. Double lecture : cépage + lieu.',
    highlight: '51 Grands Crus alsaciens, souvent un cépage sur l\'étiquette.',
    tip: 'Contrairement à Bordeaux, l\'Alsace affiche le cépage : Riesling, Gewurztraminer… Cherche ensuite le lieu-dit (ex : Schlossberg, Hengst) : c\'est lui qui signe le terroir.',
  },
  capitalQcm: {
    question: 'Quelle ville est au cœur de la Route des vins et du Haut-Rhin viticole ?',
    choices: [{ id: 'a', label: 'Reims' }, { id: 'b', label: 'Colmar' }, { id: 'c', label: 'Nancy' }, { id: 'd', label: 'Dijon' }],
    correctId: 'b',
    explanation: 'Colmar, capitale des vins d\'Alsace, au centre du Haut-Rhin et de ses Grands Crus. Strasbourg est la capitale régionale et européenne, un peu à l\'écart des plus grands crus — mais sa cathédrale et sa cave historique (qui garde un vin de 1472 !) valent le détour.',
  },
  historySlide: {
    emoji: '⛪', title: 'Une terre d\'empires',
    body: 'L\'Alsace a changé quatre fois de nationalité entre 1871 et 1945. D\'où ses flûtes rhénanes élancées, ses noms germaniques, sa culture du cépage lisible — un héritage des deux côtés du Rhin.\n\nAprès 1918 puis 1945, le vignoble se reconstruit : AOC Alsace en 1962, puis les Grands Crus reconnus à partir de 1975 et 1983 (51 aujourd\'hui). Les maisons historiques (Hugel fondée en 1639, Trimbach en 1626) portent cette mémoire : ce sont parmi les plus vieilles familles du vin français.\n\nAutre héritage : le bagay viticole alsacien mêle rigueur germanique (rendements, tri) et art de vivre français. Et le Crémant d\'Alsace, né dans les années 1970, est devenu le premier crémant de France en volume.',
    highlight: 'Cépage sur l\'étiquette = héritage germanique + clarté pour le consommateur',
    tip: 'Le Gewurztraminer s\'écrit sans tréma sur l\'étiquette (« Gewurztraminer »). Si tu vois un tréma, c\'est la graphie allemande — le vin, lui, reste alsacien.',
  },
  historySort: [
    { id: 'h1', statement: 'En Alsace, le cépage figure presque toujours sur l\'étiquette.', isTrue: true, explanation: 'VRAI. C\'est une exception française majeure : Riesling, Gewurztraminer, Pinot Gris… Le consommateur sait ce qu\'il boit — l\'inverse de Bordeaux. Pour les Grands Crus, le lieu-dit s\'ajoute au cépage.' },
    { id: 'h2', statement: 'Les Vosges apportent surtout de l\'humidité océanique au vignoble.', isTrue: false, explanation: 'FAUX. Elles font écran : l\'air s\'assèche en passant la crête (effet de foehn) et Colmar reçoit très peu de pluie. D\'où des raisins sains et des vendanges tardives possibles.' },
    { id: 'h3', statement: 'Il existe des Grands Crus en Alsace.', isTrue: true, explanation: 'VRAI. 51 lieux-dits en Grand Cru, du nord au sud — Schlossberg, Hengst, Rangen, Brand… Chacun a ses sols et son exposition propres, et seuls certains cépages y sont admis.' },
    { id: 'h4', statement: 'L\'Alsace ne produit que du vin rouge.', isTrue: false, explanation: 'FAUX. C\'est un fief de BLANCS (90 % du vignoble). Le Pinot Noir existe, en minorité — il donne des rouges légers et fruités, parfois superbes sur les terroirs calcaires.' },
  ],
  historyFill: {
    instruction: 'Complète.',
    sentence: 'Le massif qui protège l\'Alsace de la pluie s\'appelle les ___.',
    options: ['Alpes', 'Pyrénées', 'Vosges', 'Jura'],
    correctAnswer: 'Vosges',
    explanation: 'Les Vosges créent une ombre pluviométrique : l\'air humide d\'ouest perd son eau sur le versant lorrain et redescend sec sur l\'Alsace. Colmar est l\'une des villes les plus sèches de France.',
  },
  cepagesSlide: {
    emoji: '🍇', title: 'Les nobles et les autres',
    body: '⭐ RIESLING — sec, agrumes, pierre à fusil, pétrole avec l\'âge ; le roi gastronomique, roi de la garde (un grand cru peut vieillir vingt ans et plus).\n⭐ GEWURZTRAMINER — litchi, rose, épices, opulent ; le plus aromatique, souvent avec un peu de sucre résiduel qui adoucit les plats épicés.\n⭐ PINOT GRIS — poire, fumé, ample ; entre les deux, superbe avec le foie gras et les champignons.\n⭐ MUSCAT — sec et floral, le plus rare en Grand Cru.\n⚪ PINOT BLANC / SYLVANER — plus simples, vins de soif honnêtes et peu chers.\n🔴 PINOT NOIR — l\'unique rouge alsacien majeur, léger et cerise.\n\nPiège n°1 : un Riesling sec de gastronomie n\'a rien à voir avec un Gewurztraminer moelleux d\'apéritif — ne les confonds pas. Piège n°2 : « noble » ne veut pas dire « sucré » : les quatre cépages nobles se vinifient le plus souvent SECS, sauf mentions VT ou SGN.',
    highlight: 'Quatre cépages « nobles » souvent en Grand Cru : Riesling, Gewurz, Pinot Gris, Muscat.',
    tip: 'Un Riesling sec de gastronomie n\'a rien à voir avec un Gewurz moelleux d\'apéritif. Accords : Riesling + choucroute ou poissons ; Gewurztraminer + cuisine thaïe ou munster.',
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
    explanation: 'Le Riesling alsacien sec de grand cru (Schlossberg, Brand, Sommerberg…) peut vieillir des décennies et développe alors ses notes de pétrole tant recherchées. C\'est le blanc sec de garde français avec le Chardonnay bourguignon. Accord de gala : homard, turbot, choucroute de la mer.',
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
    explanation: 'Le Gewurztraminer est l\'un des blancs les plus aromatiques au monde : litchi, rose, épices douces. Souvent avec une pointe de sucre qui épouse les cuisines épicées (thaïe, indienne) et le munster — un accordculte.',
  },
  appellationSlide: {
    emoji: '🏆', title: 'AOC, Grand Cru, douceurs',
    body: 'Trois étages : ALSACE AOC (le régional, cépage nommé) · ALSACE GRAND CRU (un lieu-dit + un cépage, rendements limités, 51 sites) · CRÉMANT D\'ALSACE (bulles en méthode traditionnelle, premier crémant de France).\n\nVENDANGES TARDIVES (VT) et SÉLECTION DE GRAINS NOBLES (SGN) = des MENTIONS DE RICHESSE, pas des cépages : raisins surmûris, concentration, souvent pourriture noble pour la SGN. On les trouve surtout en Gewurztraminer et Pinot Gris, parfois en Riesling.\n\nPiège majeur : un Grand Cru n\'est PAS forcément sucré ! La plupart des Riesling Grand Cru sont SECS. Pour savoir, traque la contre-étiquette (échelle de sucrosité de certains domaines) ou demande au caviste : « il est sec ou tendre ? ».',
    highlight: 'VT et SGN = mentions de richesse, pas des cépages.',
    tip: 'Un Grand Cru n\'est pas forcément sucré. Beaucoup de Riesling GC sont secs. En cave, les mentions « sec » ou l\'échelle de douceur t\'évitent les mauvaises surprises.',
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
    explanation: 'SGN = tries successives de grains botrytisés ou passerillés, vins rares et concentrés, parmi les plus grands doux du monde avec Sauternes. La VT est le cran en dessous : surmaturité sans le tri extrême. Les deux se gardent des décennies.',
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
    explanation: '51 Grands Crus. (La Bourgogne en a 33 — ne pas confondre : en Alsace, les Grands Crus sont des LIEUX-DITS avec cépage imposé ; en Bourgogne, des parcelles hiérarchisées.) Parmi les plus cités : Schlossberg, Hengst, Brand, Rangen, Sommerberg.',
  },
  maisonsSlide: {
    emoji: '🏰', title: 'Maisons & domaines',
    body: '1. TRIMBACH (Ribeauvillé, depuis 1626) — le style SEC absolu, droit et gastronomique ; son Clos Sainte Hune, issu du Grand Cru Rosacker, est le Riesling sec le plus mythique de France.\n2. HUGEL (Riquewihr, depuis 1639) — la maison historique, inventrice du « Gentil » (assemblage de cépages) ; référence en VT et SGN.\n3. ZIND-HUMBRECHT (Turckheim) — biodynamie pionnière depuis les années 1990, vins amples et profonds, étiquettes avec indice de douceur (une aide précieuse !).\n\nLe débat alsacien en une phrase : la droiture gastronomique du Riesling sec contre la générosité aromatique du Gewurztraminer. Les deux camps ont leurs chapelles — goûte les deux avant de choisir.',
    highlight: 'Le débat alsacien : sec gastronomique vs générosité aromatique.',
    tip: 'Clos Sainte Hune (Trimbach) est une parcelle du Grand Cru Rosacker à Hunawihr — une icône de domaine, pas un Grand Cru administratif à elle seule. Zind-Humbrecht indique la douceur sur l\'étiquette : cherche le petit chiffre.',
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
    explanation: 'Icône du Riesling alsacien sec de très longue garde, issu du Rosacker à Hunawihr. Style : droiture minérale, agrumes, pétrole avec le temps. Prix de collection (plusieurs centaines d\'euros) — on le goûte pour comprendre ce qu\'un Riesling peut devenir en vingt ans.',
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
    explanation: 'Ombre pluviométrique des Vosges : Colmar est l\'une des villes les plus sèches de France. Raisins sains, peu de pourriture grise, vendanges tardives sereines — tout part de là.',
  },
  testSort: [
    { id: 't1', statement: 'Le Gewurztraminer est un cépage peu aromatique, plutôt neutre.', isTrue: false, explanation: 'FAUX. C\'est l\'inverse : litchi, rose, épices — l\'un des blancs les plus expressifs au monde. Accord : cuisine épicée, munster.' },
    { id: 't2', statement: 'Le Crémant d\'Alsace utilise la méthode traditionnelle.', isTrue: true, explanation: 'VRAI. Prise de mousse en bouteille, comme en Champagne — premier crémant de France en volume, souvent excellent rapport qualité-prix pour l\'apéro.' },
    { id: 't3', statement: 'Un Grand Cru alsacien est forcément moelleux.', isTrue: false, explanation: 'FAUX. Beaucoup de GC sont secs, surtout en Riesling. Vérifie la douceur sur la contre-étiquette ou demande au caviste.' },
    { id: 't4', statement: 'Le Pinot Noir est le principal cépage rouge d\'Alsace.', isTrue: true, explanation: 'VRAI. Léger, cerise, parfois sérieux sur calcaire — essaie-le légèrement frais, avec une tarte flambée ou une volaille.' },
    { id: 't5', statement: 'VT signifie Vendanges Tardives.', isTrue: true, explanation: 'VRAI. Surmaturité, richesse — et SGN, le cran au-dessus, par tries de grains nobles.' },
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
    explanation: 'Le pétrole / kérosène du Riesling de garde est un marqueur classique — et recherché par les amateurs. Ne t\'inquiète pas : c\'est signe d\'évolution noble, pas de défaut. Un Trimbach ou un Weinbach de quelques années te l\'apprendra.',
  },
});

_ALSACE_BASE.modules[4].activities.push({
  type: 'slide',
  id: 'al_s7',
  emoji: '🍷',
  title: 'Bouteilles repères : goûte pour comprendre',
  body: 'ACCESSIBLE — Hugel Gentil (autour d\'une douzaine d\'euros, en caviste comme en supermarché) : l\'assemblage alsacien par excellence — Riesling, Gewurztraminer, Pinot Gris et autres. Il t\'apprend le fruit alsacien joyeux : fleurs, agrumes, épices douces. Parfait avec une tarte flambée ou un poulet au curry doux.\n\nPRESTIGE — Trimbach Clos Sainte Hune (plusieurs centaines d\'euros, à partager ou à rêver) : le Riesling sec absolu — droiture, minéralité, garde de plusieurs décennies. Il t\'apprend ce qu\'est un grand blanc sec : tension, profondeur, pétrole naissant. Entre les deux, un Riesling du Domaine Weinbach Schlossberg (quelques dizaines d\'euros) montre déjà le niveau Grand Cru.\n\nRepère douceur : chez Zind-Humbrecht, le petit indice chiffré sur l\'étiquette te dit si le vin est sec ou tendre — utilise-le avant d\'acheter.',
  highlight: '1 assemblage joyeux · 1 Riesling de légende',
  tip: 'Sers les blancs d\'Alsace à 10-12 °C, pas glacials : trop froid, tu tues les arômes — surtout le Gewurztraminer.',
});

_ALSACE_BASE.modules[5].activities.push({
  type: 'qcm',
  id: 'al_q7',
  question: 'Chez le caviste, tu veux un blanc SEC pour une choucroute. Deux Grand Cru : un Riesling et un Gewurztraminer. Que faire ?',
  choices: [
    { id: 'a', label: 'Prendre le Gewurztraminer : Grand Cru = toujours sec' },
    { id: 'b', label: 'Prendre le Riesling, et vérifier la douceur sur l\'étiquette' },
    { id: 'c', label: 'Prendre une Vendanges Tardives : VT veut dire sec' },
    { id: 'd', label: 'Éviter les Grands Crus : ils sont tous moelleux' },
  ],
  correctId: 'b',
  explanation: 'Le Riesling Grand Cru est le plus souvent sec — l\'accord choucroute idéal. Mais « Grand Cru » ne garantit pas la sécheresse (surtout en Gewurztraminer), et VT signifie richesse, pas sécheresse. Réflexe : Riesling d\'abord, et contrôle de l\'indice de douceur ou question au caviste.',
});

export const ALSACE_COURSE: Course = _ALSACE_BASE;
