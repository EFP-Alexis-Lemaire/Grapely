import type {
  Course,
  CourseModule,
  FillActivity,
  LabelActivity,
  MapActivity,
  MapZone,
  PairActivity,
  QCMActivity,
  SortCard,
  SpotActivity,
  SlideActivity,
} from '@/data/courseTypes';

const FRANCE_ZONES: MapZone[] = [
  { id: 'nord', label: 'Normandie', x: 0.28, y: 0.18 },
  { id: 'champagne', label: 'Champagne', x: 0.52, y: 0.22 },
  { id: 'alsace', label: 'Alsace', x: 0.78, y: 0.32 },
  { id: 'loire', label: 'Loire', x: 0.32, y: 0.42 },
  { id: 'bourgogne', label: 'Bourgogne', x: 0.58, y: 0.48 },
  { id: 'bordeaux', label: 'Bordeaux', x: 0.25, y: 0.62 },
  { id: 'rhone', label: 'Vallée du Rhône', x: 0.65, y: 0.68 },
  { id: 'provence', label: 'Provence', x: 0.70, y: 0.82 },
  { id: 'languedoc', label: 'Languedoc', x: 0.48, y: 0.84 },
];

export interface RegionSpec {
  id: string;
  title: string;
  color: string;
  p: string; // id prefix

  geoSlide: Omit<SlideActivity, 'type' | 'id'>;
  mapCorrectId: string;
  mapExplanation: string;
  mapQuestion?: string;
  mapExtraZones?: MapZone[];
  skipFranceMap?: boolean;
  worldMapKey?: string;
  zonesSlide: Omit<SlideActivity, 'type' | 'id'>;
  capitalQcm: Omit<QCMActivity, 'type' | 'id'>;

  historySlide: Omit<SlideActivity, 'type' | 'id'>;
  historySort: SortCard[];
  historyFill: Omit<FillActivity, 'type' | 'id'>;

  cepagesSlide: Omit<SlideActivity, 'type' | 'id'>;
  cepagesPair: Omit<PairActivity, 'type' | 'id'>;
  cepagesQcm: Omit<QCMActivity, 'type' | 'id'>;
  cepagesSpot: Omit<SpotActivity, 'type' | 'id'>;

  appellationSlide: Omit<SlideActivity, 'type' | 'id'>;
  appellationSpot: Omit<SpotActivity, 'type' | 'id'>;
  appellationLabel: Omit<LabelActivity, 'type' | 'id' | 'mapKey'>;
  appellationQcm: Omit<QCMActivity, 'type' | 'id'>;

  maisonsSlide: Omit<SlideActivity, 'type' | 'id'>;
  maisonsPair: Omit<PairActivity, 'type' | 'id'>;
  maisonsQcm: Omit<QCMActivity, 'type' | 'id'>;

  testQcm1: Omit<QCMActivity, 'type' | 'id'>;
  testSort: SortCard[];
  testQcm2: Omit<QCMActivity, 'type' | 'id'>;
}

export function buildRegionCourse(s: RegionSpec): Course {
  const p = s.p;
  const modules: CourseModule[] = [
    {
      id: `${s.id}_geo`,
      title: 'La région sur la carte',
      emoji: '🗺️',
      activities: [
        { type: 'slide', id: `${p}_s1`, ...s.geoSlide },
        {
          type: 'map',
          id: `${p}_m1`,
          question: s.mapQuestion
            ?? (s.skipFranceMap
              ? `Où se trouve ${s.title} ?`
              : `Où se trouve ${s.title} sur la carte de France ?`),
          mapKey: s.worldMapKey ?? 'france',
          zones: s.mapExtraZones ?? FRANCE_ZONES,
          correctId: s.mapCorrectId,
          explanation: s.mapExplanation,
        } satisfies MapActivity,
        { type: 'slide', id: `${p}_s2`, ...s.zonesSlide },
        { type: 'qcm', id: `${p}_q1`, ...s.capitalQcm },
      ],
    },
    {
      id: `${s.id}_histoire`,
      title: 'Histoire & terroir',
      emoji: '⛪',
      activities: [
        { type: 'slide', id: `${p}_s3`, ...s.historySlide },
        { type: 'sort', id: `${p}_so1`, instruction: `VRAI ou FAUX sur l'histoire de ${s.title} ?`, cards: s.historySort },
        { type: 'fill', id: `${p}_f1`, ...s.historyFill },
      ],
    },
    {
      id: `${s.id}_cepages`,
      title: 'Cépages & styles',
      emoji: '🍇',
      activities: [
        { type: 'slide', id: `${p}_s4`, ...s.cepagesSlide },
        { type: 'pair', id: `${p}_p1`, ...s.cepagesPair },
        { type: 'qcm', id: `${p}_q2`, ...s.cepagesQcm },
        { type: 'spot', id: `${p}_sp1`, ...s.cepagesSpot },
      ],
    },
    {
      id: `${s.id}_appellations`,
      title: 'Appellations & hiérarchie',
      emoji: '🏆',
      activities: [
        { type: 'slide', id: `${p}_s5`, ...s.appellationSlide },
        { type: 'spot', id: `${p}_sp2`, ...s.appellationSpot },
        { type: 'label', id: `${p}_l1`, mapKey: `${s.id}_labels`, ...s.appellationLabel },
        { type: 'qcm', id: `${p}_q3`, ...s.appellationQcm },
      ],
    },
    {
      id: `${s.id}_maisons`,
      title: 'Maisons & personnages',
      emoji: '🏰',
      activities: [
        { type: 'slide', id: `${p}_s6`, ...s.maisonsSlide },
        { type: 'pair', id: `${p}_p2`, ...s.maisonsPair },
        { type: 'qcm', id: `${p}_q4`, ...s.maisonsQcm },
      ],
    },
    {
      id: `${s.id}_test_final`,
      title: 'Test final',
      emoji: '🏆',
      activities: [
        { type: 'qcm', id: `${p}_q5`, ...s.testQcm1 },
        { type: 'sort', id: `${p}_so2`, instruction: `VRAI ou FAUX — test final ${s.title}`, cards: s.testSort },
        { type: 'qcm', id: `${p}_q6`, ...s.testQcm2 },
      ],
    },
  ];

  return { id: s.id, title: s.title, color: s.color, modules };
}

function qcm(
  question: string,
  choices: [string, string, string, string],
  correct: 0 | 1 | 2 | 3,
  explanation: string,
): Omit<QCMActivity, 'type' | 'id'> {
  const ids = ['a', 'b', 'c', 'd'] as const;
  return {
    question,
    choices: choices.map((label, i) => ({ id: ids[i], label })),
    correctId: ids[correct],
    explanation,
  };
}

function slide(emoji: string, title: string, body: string, highlight?: string, tip?: string): Omit<SlideActivity, 'type' | 'id'> {
  return { emoji, title, body, highlight, tip };
}

/** Pack compact pour générer un cours au format Bourgogne (mêmes mini-jeux). */
export function packCourse(c: {
  id: string; title: string; color: string; p: string;
  mapCorrectId: string; mapExplanation: string; mapQuestion?: string;
  mapExtraZones?: MapZone[]; skipFranceMap?: boolean; worldMapKey?: string;
  geo: [string, string, string, string?, string?];
  zones: [string, string, string, string?, string?];
  capital: [string, [string, string, string, string], 0 | 1 | 2 | 3, string];
  history: [string, string, string, string?, string?];
  vf: [string, boolean, string][];
  fill: [string, string, string[], string, string];
  cep: [string, string, string, string?, string?];
  pairs: [string, string][];
  cepQ: [string, [string, string, string, string], 0 | 1 | 2 | 3, string];
  spot: [string, [string, string][], 0 | 1 | 2 | 3, string];
  app: [string, string, string, string?, string?];
  appSpot: [string, [string, string][], 0 | 1 | 2 | 3, string];
  labels: [string, string][];
  extraLabels?: string[];
  appQ: [string, [string, string, string, string], 0 | 1 | 2 | 3, string];
  maisons: [string, string, string, string?, string?];
  mPairs: [string, string][];
  mQ: [string, [string, string, string, string], 0 | 1 | 2 | 3, string];
  test1: [string, [string, string, string, string], 0 | 1 | 2 | 3, string];
  testVf: [string, boolean, string][];
  test2: [string, [string, string, string, string], 0 | 1 | 2 | 3, string];
}): Course {
  return buildRegionCourse({
    id: c.id, title: c.title, color: c.color, p: c.p,
    mapCorrectId: c.mapCorrectId, mapExplanation: c.mapExplanation, mapQuestion: c.mapQuestion,
    mapExtraZones: c.mapExtraZones, skipFranceMap: c.skipFranceMap, worldMapKey: c.worldMapKey,
    geoSlide: slide(c.geo[0], c.geo[1], c.geo[2], c.geo[3], c.geo[4]),
    zonesSlide: slide(c.zones[0], c.zones[1], c.zones[2], c.zones[3], c.zones[4]),
    capitalQcm: qcm(...c.capital),
    historySlide: slide(c.history[0], c.history[1], c.history[2], c.history[3], c.history[4]),
    historySort: c.vf.map((x, i) => ({ id: `h${i}`, statement: x[0], isTrue: x[1], explanation: x[2] })),
    historyFill: {
      instruction: 'Complète.',
      sentence: c.fill[1],
      options: c.fill[2],
      correctAnswer: c.fill[3],
      explanation: c.fill[4],
    },
    cepagesSlide: slide(c.cep[0], c.cep[1], c.cep[2], c.cep[3], c.cep[4]),
    cepagesPair: {
      instruction: c.pairs.length ? 'Associe.' : 'Associe.',
      pairs: c.pairs.map((x, i) => ({ id: `p${i}`, left: x[0], right: x[1] })),
    },
    cepagesQcm: qcm(...c.cepQ),
    cepagesSpot: {
      question: c.spot[0],
      cards: c.spot[1].map((x, i) => ({ id: ['a', 'b', 'c', 'd'][i], emoji: x[0], label: x[1] })),
      correctId: ['a', 'b', 'c', 'd'][c.spot[2]],
      explanation: c.spot[3],
    },
    appellationSlide: slide(c.app[0], c.app[1], c.app[2], c.app[3], c.app[4]),
    appellationSpot: {
      question: c.appSpot[0],
      cards: c.appSpot[1].map((x, i) => ({ id: ['a', 'b', 'c', 'd'][i], emoji: x[0], label: x[1] })),
      correctId: ['a', 'b', 'c', 'd'][c.appSpot[2]],
      explanation: c.appSpot[3],
    },
    appellationLabel: {
      instruction: 'Replace les éléments.',
      items: c.labels.map((x, i) => ({ number: i + 1, correctLabel: x[0], hint: x[1] })),
      options: [...c.labels.map(x => x[0]), ...(c.extraLabels ?? ['Champagne', 'Pauillac'])],
    },
    appellationQcm: qcm(...c.appQ),
    maisonsSlide: slide(c.maisons[0], c.maisons[1], c.maisons[2], c.maisons[3], c.maisons[4]),
    maisonsPair: {
      instruction: 'Associe.',
      pairs: c.mPairs.map((x, i) => ({ id: `m${i}`, left: x[0], right: x[1] })),
    },
    maisonsQcm: qcm(...c.mQ),
    testQcm1: qcm(...c.test1),
    testSort: c.testVf.map((x, i) => ({ id: `t${i}`, statement: x[0], isTrue: x[1], explanation: x[2] })),
    testQcm2: qcm(...c.test2),
  });
}
