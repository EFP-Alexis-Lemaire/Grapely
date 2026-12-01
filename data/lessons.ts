import { WineLevel } from '@/store/useUserStore';

export type LessonId =
  | 'bases'
  | 'degustation'
  | 'accords'
  | 'bourgogne'
  | 'bordeaux'
  | 'champagne'
  | 'alsace'
  | 'loire'
  | 'rhone'
  | 'beaujolais'
  | 'provence'
  | 'languedoc'
  | 'sud_ouest'
  | 'jura'
  | 'italie'
  | 'toscane'
  | 'venetie'
  | 'espagne'
  | 'priorat'
  | 'portugal'
  | 'vinho_verde'
  | 'allemagne'
  | 'rheingau'
  | 'californie'
  | 'oregon'
  | 'argentine_chili'
  | 'australie_nz'
  | 'sicile'
  | 'lisbonne'
  | 'jerez'
  | 'tokaj'
  | 'santorin'
  | 'georgie';

export type LessonCountry =
  | 'fondation'
  | 'france'
  | 'italie'
  | 'espagne'
  | 'portugal'
  | 'allemagne'
  | 'usa'
  | 'argentine'
  | 'australie'
  | 'hongrie'
  | 'grece'
  | 'georgie';

export const COUNTRY_ORDER: LessonCountry[] = [
  'fondation', 'france', 'italie', 'espagne', 'portugal', 'allemagne', 'usa', 'argentine', 'australie', 'hongrie', 'grece', 'georgie',
];

export const COUNTRY_LABELS: Record<LessonCountry, string> = {
  fondation: 'Fondations',
  france: 'France',
  italie: 'Italie',
  espagne: 'Espagne',
  portugal: 'Portugal',
  allemagne: 'Allemagne',
  usa: 'États-Unis',
  argentine: 'Argentine & Chili',
  australie: 'Australie & N-Z',
  hongrie: 'Hongrie',
  grece: 'Grèce',
  georgie: 'Géorgie',
};

export interface Lesson {
  id: LessonId;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  colorLight: string;
  country: LessonCountry;
  difficulty: 1 | 2 | 3 | 4;
  durationMin: number;
  bottleCount: number;
  isFoundation: boolean;
  recommendedFor: WineLevel[];
  description: string;
  keyPoints: string[];
  available: boolean;
}

export const LESSONS: Lesson[] = [
  {
    id: 'bases',
    title: 'Les bases du vin',
    subtitle: 'Le point de départ parfait',
    emoji: '🍇',
    color: '#6B4C9A',
    colorLight: '#F3EEFB',
    country: 'fondation',
    difficulty: 1,
    durationMin: 20,
    bottleCount: 0,
    isFoundation: true,
    recommendedFor: ['debutant'],
    description:
      'Comprendre ce qu\'est le vin, comment il est fait, et pourquoi il existe autant de styles différents.',
    keyPoints: ['Région ≠ Appellation ≠ Cépage', 'Rouge, blanc, rosé, bulles', 'Comment lire une étiquette'],
    available: true,
  },
  {
    id: 'degustation',
    title: "L'art de la dégustation",
    subtitle: 'Voir, sentir, goûter comme un pro',
    emoji: '👁️',
    color: '#8B0030',
    colorLight: '#FBF0F3',
    country: 'fondation',
    difficulty: 2,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: true,
    recommendedFor: ['amateur', 'passionne'],
    description:
      "Apprendre à regarder, sentir et goûter : structure du vin, vocabulaire des arômes, méthode en cinq temps et reconnaissance des défauts.",
    keyPoints: ['Robe, nez, bouche', 'Acidité, tanins, finale', 'Reconnaître les défauts'],
    available: true,
  },
  {
    id: 'accords',
    title: 'Accords mets & vins',
    subtitle: 'Le bon vin au bon plat',
    emoji: '🍽️',
    color: '#1A0008',
    colorLight: '#F5F0F1',
    country: 'fondation',
    difficulty: 2,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: true,
    recommendedFor: ['expert'],
    description:
      "Les règles d'accord, les pièges classiques (piment, artichaut, vinaigrette), les fromages, les cuisines du monde et l'ordre du repas.",
    keyPoints: ['Acidité, gras, tanins', 'Piment et umami', 'Fromages et desserts'],
    available: true,
  },

  // ── France ────────────────────────────────────────────────────────────────
  {
    id: 'bourgogne',
    title: 'Bourgogne',
    subtitle: 'Le terroir à la française',
    emoji: '🇫🇷',
    color: '#8B0030',
    colorLight: '#FBF0F3',
    country: 'france',
    difficulty: 2,
    durationMin: 35,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['debutant', 'amateur', 'passionne', 'expert'],
    description:
      'La région où le concept de terroir est poussé à l\'extrême. Pinot Noir, Chardonnay, Chablis, Côte d\'Or.',
    keyPoints: ['Pinot Noir & Chardonnay', 'Les Climats UNESCO', '3 maisons emblématiques'],
    available: true,
  },
  {
    id: 'bordeaux',
    title: 'Bordeaux',
    subtitle: 'Le prestige des châteaux',
    emoji: '🏰',
    color: '#7B3F00',
    colorLight: '#FBF4EE',
    country: 'france',
    difficulty: 2,
    durationMin: 35,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['debutant', 'amateur', 'passionne', 'expert'],
    description:
      'Cabernet Sauvignon, Merlot, et les assemblages de la rive gauche et de la rive droite.',
    keyPoints: ['Cabernet vs Merlot', 'Rive gauche / rive droite', 'Classement de 1855'],
    available: true,
  },
  {
    id: 'champagne',
    title: 'Champagne',
    subtitle: 'L\'art des bulles',
    emoji: '🥂',
    color: '#B8960C',
    colorLight: '#FBF9EE',
    country: 'france',
    difficulty: 2,
    durationMin: 30,
    bottleCount: 2,
    isFoundation: false,
    recommendedFor: ['debutant', 'amateur', 'passionne', 'expert'],
    description:
      'La méthode traditionnelle, les grandes maisons, et l\'assemblage Pinot Noir, Meunier et Chardonnay.',
    keyPoints: ['Méthode traditionnelle', 'Brut, millésimé, blanc de blancs', 'Grandes maisons'],
    available: true,
  },
  {
    id: 'alsace',
    title: 'Alsace',
    subtitle: 'Les cépages aromatiques',
    emoji: '🌸',
    color: '#2E7D32',
    colorLight: '#EFF7EF',
    country: 'france',
    difficulty: 2,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description:
      'Riesling, Gewurztraminer, Pinot Gris — des blancs parmi les plus expressifs d\'Europe.',
    keyPoints: ['Riesling roi des blancs', 'Secs à liquoreux', 'Mention du cépage'],
    available: true,
  },
  {
    id: 'loire',
    title: 'Val de Loire',
    subtitle: 'Du Muscadet au Sancerre',
    emoji: '🌿',
    color: '#558B2F',
    colorLight: '#F1F8E9',
    country: 'france',
    difficulty: 2,
    durationMin: 32,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['debutant', 'amateur', 'passionne'],
    description:
      'Le plus long vignoble de France : Melon, Chenin, Sauvignon, Cabernet Franc.',
    keyPoints: ['Sancerre & Pouilly-Fumé', 'Chenin sec à liquoreux', 'Cabernet Franc de Chinon'],
    available: true,
  },
  {
    id: 'rhone',
    title: 'Vallée du Rhône',
    subtitle: 'Syrah au nord, Grenache au sud',
    emoji: '☀️',
    color: '#C44B00',
    colorLight: '#FBF2EE',
    country: 'france',
    difficulty: 3,
    durationMin: 35,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description:
      'Côte-Rôtie, Hermitage, Châteauneuf-du-Pape — deux Rhône, deux climats, deux styles.',
    keyPoints: ['Rhône Nord vs Sud', 'Syrah, Grenache, Mourvèdre', 'Châteauneuf-du-Pape'],
    available: true,
  },
  {
    id: 'beaujolais',
    title: 'Beaujolais',
    subtitle: 'Le Gamay en fête',
    emoji: '🍒',
    color: '#AD1457',
    colorLight: '#FCE4EC',
    country: 'france',
    difficulty: 2,
    durationMin: 25,
    bottleCount: 2,
    isFoundation: false,
    recommendedFor: ['debutant', 'amateur'],
    description:
      'Au sud de la Bourgogne, le Gamay et la macération carbonique. Dix crus, bien plus que le Nouveau.',
    keyPoints: ['Gamay & granite', '10 crus (Morgon, Fleurie...)', 'Nouveau ≠ toute la région'],
    available: true,
  },
  {
    id: 'provence',
    title: 'Provence',
    subtitle: 'Le rosé et la garrigue',
    emoji: '🫒',
    color: '#E65100',
    colorLight: '#FFF3E0',
    country: 'france',
    difficulty: 2,
    durationMin: 28,
    bottleCount: 2,
    isFoundation: false,
    recommendedFor: ['debutant', 'amateur', 'passionne'],
    description:
      'Premier vignoble de rosé au monde, Bandol et Mourvèdre, Côtes de Provence.',
    keyPoints: ['Rosé de pressurage', 'Bandol & Mourvèdre', 'Cinsault, Grenache, Rolle'],
    available: true,
  },
  {
    id: 'languedoc',
    title: 'Languedoc-Roussillon',
    subtitle: 'Le réveil du Midi',
    emoji: '🌾',
    color: '#EF6C00',
    colorLight: '#FFF8E1',
    country: 'france',
    difficulty: 2,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne'],
    description:
      'Plus grand vignoble de France : Corbières, Pic Saint-Loup, Picpoul, et les vins doux du Roussillon.',
    keyPoints: ['GSM méditerranéen', 'Picpoul de Pinet', 'Rivesaltes & Banyuls'],
    available: true,
  },
  {
    id: 'sud_ouest',
    title: 'Sud-Ouest',
    subtitle: 'Cahors, Madiran, Jurançon',
    emoji: '🦆',
    color: '#5D4037',
    colorLight: '#EFEBE9',
    country: 'france',
    difficulty: 3,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description:
      'Cépages identitaires loin de Bordeaux : Malbec, Tannat, Gros et Petit Manseng, Négrette.',
    keyPoints: ['Cahors = Malbec', 'Madiran & Tannat', 'Jurançon moelleux'],
    available: true,
  },
  {
    id: 'jura',
    title: 'Jura',
    subtitle: 'Vin jaune et Savagnin',
    emoji: '🧀',
    color: '#F9A825',
    colorLight: '#FFFDE7',
    country: 'france',
    difficulty: 3,
    durationMin: 28,
    bottleCount: 2,
    isFoundation: false,
    recommendedFor: ['passionne', 'expert'],
    description:
      'Petit vignoble, grande identité : vin jaune, ouillage, Poulsard, Trousseau, Château-Chalon.',
    keyPoints: ['Savagnin & voile', 'Vin jaune 6 ans 3 mois', 'Poulsard / Trousseau'],
    available: true,
  },

  // ── Italie ────────────────────────────────────────────────────────────────
  {
    id: 'italie',
    title: 'Piémont',
    subtitle: 'Barolo, Barbaresco, Nebbiolo',
    emoji: '🇮🇹',
    color: '#B71C1C',
    colorLight: '#FBEAEE',
    country: 'italie',
    difficulty: 3,
    durationMin: 35,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description:
      'Le roi Nebbiolo, les Langhe, et la DOCG la plus austère d\'Italie.',
    keyPoints: ['Nebbiolo = Barolo', 'Barbaresco plus précoce', 'Barbera & Dolcetto'],
    available: true,
  },
  {
    id: 'toscane',
    title: 'Toscane',
    subtitle: 'Chianti, Brunello, Super Tuscans',
    emoji: '🌳',
    color: '#9B1B30',
    colorLight: '#F9E8EA',
    country: 'italie',
    difficulty: 3,
    durationMin: 35,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description:
      'Sangiovese en maître, Chianti Classico, Brunello di Montalcino et Bolgheri.',
    keyPoints: ['Sangiovese', 'Gallo Nero', 'Bolgheri & Super Tuscans'],
    available: true,
  },
  {
    id: 'venetie',
    title: 'Vénétie',
    subtitle: 'Amarone, Soave, Prosecco',
    emoji: '🫧',
    color: '#C62828',
    colorLight: '#FFEBEE',
    country: 'italie',
    difficulty: 2,
    durationMin: 30,
    bottleCount: 2,
    isFoundation: false,
    recommendedFor: ['debutant', 'amateur', 'passionne'],
    description:
      'Valpolicella et Amarone, Soave de Garganega, Prosecco des collines de Valdobbiadene.',
    keyPoints: ['Amarone vs Recioto', 'Glera / Charmat', 'Soave'],
    available: true,
  },

  // ── Espagne ───────────────────────────────────────────────────────────────
  {
    id: 'espagne',
    title: 'Rioja',
    subtitle: 'Tempranillo et élevage',
    emoji: '🇪🇸',
    color: '#C62828',
    colorLight: '#FBEAEA',
    country: 'espagne',
    difficulty: 3,
    durationMin: 32,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description:
      'Crianza, Reserva, Gran Reserva. Tempranillo, barrique, Haro et villages de l\'Èbre.',
    keyPoints: ['Tempranillo', 'Crianza → Gran Reserva', 'Rioja Alta / Alavesa'],
    available: true,
  },
  {
    id: 'priorat',
    title: 'Priorat',
    subtitle: 'Schistes et Grenache',
    emoji: '⛰️',
    color: '#6A1B9A',
    colorLight: '#F3E5F5',
    country: 'espagne',
    difficulty: 3,
    durationMin: 28,
    bottleCount: 2,
    isFoundation: false,
    recommendedFor: ['passionne', 'expert'],
    description:
      'Llicorella, costers, Grenache et Carignan de vieilles vignes en Catalogne.',
    keyPoints: ['Llicorella', 'Grenache & Cariñena', 'DOCa Priorat'],
    available: true,
  },

  // ── Portugal ──────────────────────────────────────────────────────────────
  {
    id: 'portugal',
    title: 'Douro & Porto',
    subtitle: 'Mutage, schistes, quintas',
    emoji: '⚓',
    color: '#1565C0',
    colorLight: '#E3F2FD',
    country: 'portugal',
    difficulty: 3,
    durationMin: 30,
    bottleCount: 2,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description:
      'Porto vintage et tawny, vins secs du Douro, Touriga Nacional.',
    keyPoints: ['Ruby / tawny / vintage', 'Mutage', 'Douro DOC sec'],
    available: true,
  },
  {
    id: 'vinho_verde',
    title: 'Vinho Verde',
    subtitle: 'Alvarinho atlantique',
    emoji: '🌿',
    color: '#2E7D32',
    colorLight: '#E8F5E9',
    country: 'portugal',
    difficulty: 2,
    durationMin: 22,
    bottleCount: 2,
    isFoundation: false,
    recommendedFor: ['debutant', 'amateur'],
    description:
      'Minho, Alvarinho de Monção, cousin de l\'Albariño galicien.',
    keyPoints: ['Alvarinho', 'Monção e Melgaço', 'Acidité atlantique'],
    available: true,
  },

  // ── Allemagne ─────────────────────────────────────────────────────────────
  {
    id: 'allemagne',
    title: 'Moselle',
    subtitle: 'Riesling d\'ardoise',
    emoji: '🍋',
    color: '#F9A825',
    colorLight: '#FFF8E1',
    country: 'allemagne',
    difficulty: 3,
    durationMin: 30,
    bottleCount: 2,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description:
      'Coteaux d\'ardoise, Kabinett à TBA, Trocken et GG.',
    keyPoints: ['Riesling & ardoise', 'Kabinett → TBA', 'Trocken vs sucré'],
    available: true,
  },
  {
    id: 'rheingau',
    title: 'Rheingau',
    subtitle: 'Riesling et Spätburgunder',
    emoji: '🦅',
    color: '#EF6C00',
    colorLight: '#FFF3E0',
    country: 'allemagne',
    difficulty: 3,
    durationMin: 28,
    bottleCount: 2,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description:
      'Rive sud du Rhin, Johannisberg, Pinot Noir d\'Assmannshausen.',
    keyPoints: ['Exposition sud', 'Schloss Johannisberg', 'Spätburgunder'],
    available: true,
  },

  // ── États-Unis ────────────────────────────────────────────────────────────
  {
    id: 'californie',
    title: 'Napa & Sonoma',
    subtitle: 'Cabernet et Jugement de Paris',
    emoji: '🇺🇸',
    color: '#00695C',
    colorLight: '#E0F2F1',
    country: 'usa',
    difficulty: 2,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description:
      'Napa Valley, Cabernet, Pinot de Sonoma, AVA et cépage sur l\'étiquette.',
    keyPoints: ['Napa Cabernet', 'Jugement de Paris 1976', 'Zinfandel'],
    available: true,
  },
  {
    id: 'oregon',
    title: 'Oregon',
    subtitle: 'Pinot de la Willamette',
    emoji: '🌲',
    color: '#33691E',
    colorLight: '#F1F8E9',
    country: 'usa',
    difficulty: 2,
    durationMin: 28,
    bottleCount: 2,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne'],
    description:
      'Willamette Valley, Pinot Noir de climat frais, pont avec la Bourgogne (Drouhin).',
    keyPoints: ['Willamette Pinot', 'Drouhin 1987', 'Climat frais'],
    available: true,
  },

  // ── Nouveau Monde ─────────────────────────────────────────────────────────
  {
    id: 'argentine_chili',
    title: 'Mendoza & Chili',
    subtitle: 'Malbec, Carmenère, Andes',
    emoji: '⛰️',
    color: '#4E342E',
    colorLight: '#EFEBE9',
    country: 'argentine',
    difficulty: 2,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['debutant', 'amateur', 'passionne'],
    description:
      'Malbec de Mendoza, altitude andine, Carmenère chilien et Casablanca.',
    keyPoints: ['Malbec & altitude', 'Carmenère du Chili', 'Côtes pacifique vs Andes'],
    available: true,
  },
  {
    id: 'australie_nz',
    title: 'Barossa & Marlborough',
    subtitle: 'Shiraz et Sauvignon',
    emoji: '🌏',
    color: '#00838F',
    colorLight: '#E0F7FA',
    country: 'australie',
    difficulty: 2,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['debutant', 'amateur', 'passionne'],
    description:
      'Barossa Shiraz, Hunter Semillon, et le Sauvignon explosif de Marlborough.',
    keyPoints: ['Shiraz vs Syrah', 'Marlborough Sauvignon', 'Hunter Valley'],
    available: true,
  },
  {
    id: 'sicile',
    title: 'Sicile',
    subtitle: "Nero d'Avola, Etna et Marsala",
    emoji: '🏝️',
    color: '#C62828',
    colorLight: '#FFEBEE',
    country: 'italie',
    difficulty: 2,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['debutant', 'amateur', 'passionne'],
    description: "La plus grande île de Méditerranée : Nero d'Avola, Etna, Cerasuolo di Vittoria, Marsala.",
    keyPoints: ["Nero d'Avola", "Etna Rosso", "Marsala muté"],
    available: true,
  },
  {
    id: 'lisbonne',
    title: 'Lisbonne',
    subtitle: 'Bucelas, Colares et Setúbal',
    emoji: '🌊',
    color: '#00695C',
    colorLight: '#E0F2F1',
    country: 'portugal',
    difficulty: 2,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['debutant', 'amateur', 'passionne'],
    description: 'La capitale portugaise : Bucelas (Arinto), Colares (Ramisco sur sable), Setúbal (Moscatel).',
    keyPoints: ['Colares sur sable', 'Bucelas frais', 'Setúbal muté'],
    available: true,
  },
  {
    id: 'jerez',
    title: 'Jerez',
    subtitle: 'Le triangle du Xérès',
    emoji: '🔺',
    color: '#F9A825',
    colorLight: '#FFF8E1',
    country: 'espagne',
    difficulty: 3,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description: 'Le Xérès (Sherry) : Fino, Amontillado, Oloroso, Pedro Ximénez.',
    keyPoints: ['Flor', 'Palomino', 'Styles de Xérès'],
    available: true,
  },
  {
    id: 'tokaj',
    title: 'Tokaj',
    subtitle: 'Le roi des vins, le vin des rois',
    emoji: '🇭🇺',
    color: '#F57F17',
    colorLight: '#FFF3E0',
    country: 'hongrie',
    difficulty: 3,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description: 'La Hongrie : Furmint, Tokaj Aszú, puttonyos, botrytis.',
    keyPoints: ['Furmint', 'Botrytis', 'Puttonyos'],
    available: true,
  },
  {
    id: 'santorin',
    title: 'Santorin',
    subtitle: 'Assyrtiko, Vinsanto, volcan',
    emoji: '🇬🇷',
    color: '#0277BD',
    colorLight: '#E1F5FE',
    country: 'grece',
    difficulty: 3,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description: 'La Grèce : Assyrtiko de Santorin, Vinsanto, Némée, Naoussa.',
    keyPoints: ['Assyrtiko', 'Vinsanto', 'Kouloura'],
    available: true,
  },
  {
    id: 'georgie',
    title: 'Géorgie',
    subtitle: 'Qvevri, Saperavi, berceau du vin',
    emoji: '🇬🇪',
    color: '#8E24AA',
    colorLight: '#F3E5F5',
    country: 'georgie',
    difficulty: 3,
    durationMin: 30,
    bottleCount: 3,
    isFoundation: false,
    recommendedFor: ['amateur', 'passionne', 'expert'],
    description: 'La Géorgie : Saperavi, Rkatsiteli, qvevri, orange wines.',
    keyPoints: ['Saperavi', 'Qvevri', 'Vin ambré'],
    available: true,
  },
];

export function getRecommendedLesson(level: WineLevel): Lesson {
  const id = START_LESSON_BY_LEVEL[level] ?? 'bases';
  return (
    LESSONS.find((l) => l.id === id && l.available) ??
    LESSONS.find((l) => l.id === 'bases')!
  );
}

export function getSortedLessons(): Lesson[] {
  const countryRank = Object.fromEntries(COUNTRY_ORDER.map((c, i) => [c, i])) as Record<LessonCountry, number>;
  return [...LESSONS].sort((a, b) => {
    if (a.available !== b.available) return a.available ? -1 : 1;
    if (a.country !== b.country) return countryRank[a.country] - countryRank[b.country];
    return a.difficulty - b.difficulty;
  });
}

export function getLessonsByCountry(): { country: LessonCountry; label: string; lessons: Lesson[] }[] {
  return COUNTRY_ORDER.map((country) => ({
    country,
    label: COUNTRY_LABELS[country],
    lessons: LESSONS.filter((l) => l.country === country),
  })).filter((g) => g.lessons.length > 0);
}

export const DIFFICULTY_LABELS: Record<number, string> = {
  1: 'Débutant',
  2: 'Intermédiaire',
  3: 'Avancé',
  4: 'Expert',
};

export const WINE_LEVEL_LABELS: Record<WineLevel, string> = {
  debutant: 'Débutant',
  amateur: 'Amateur',
  passionne: 'Passionné',
  expert: 'Expert',
};

// Onboarding : 4 niveaux déclarés, 3 points de départ "Fondations".
// amateur + passionné = connaisseur, expert = pro.
const START_LESSON_BY_LEVEL: Record<WineLevel, LessonId> = {
  debutant: 'bases',
  amateur: 'degustation',
  passionne: 'degustation',
  expert: 'accords',
};

// ── Ancien découpage freemium (conservé pour compatibilité) ──────────────────
// Toutes les leçons sont désormais accessibles à tous ; seules les fonctions
// IA restent limitées pour les comptes gratuits.

const FREE_LESSON_IDS: string[] = ['bases', 'bourgogne', 'halloween_2026', 'christmas_2026'];

export function isLessonFree(id: string | undefined | null): boolean {
  if (!id) return false;
  return FREE_LESSON_IDS.includes(id);
}
