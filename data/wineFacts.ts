export interface WineFact {
  id: string;
  fact: string;
  emoji: string;
  category: 'histoire' | 'terroir' | 'cepage' | 'degustation' | 'culture' | 'science';
}

export const WINE_FACTS: WineFact[] = [
  // Histoire
  {
    id: 'f01',
    fact: "La plus vieille bouteille de vin connue date de 325 ap. J.-C. Elle a été retrouvée dans une tombe romaine près de Speyer, en Allemagne.",
    emoji: '🏺',
    category: 'histoire',
  },
  {
    id: 'f02',
    fact: "Les moines cisterciens du Moyen Âge goûtaient littéralement la terre pour choisir les meilleures parcelles. C'est l'origine du concept de terroir.",
    emoji: '⛪',
    category: 'histoire',
  },
  {
    id: 'f03',
    fact: "Louis Pasteur a découvert que le vin pouvait vieillir grâce à de petites quantités d'oxygène. Il a inventé la pasteurisation en étudiant le vin.",
    emoji: '🔬',
    category: 'histoire',
  },
  {
    id: 'f04',
    fact: "Les Ducs de Bourgogne au XIVe siècle ont banni le Gamay de la Côte d'Or pour imposer le Pinot Noir, jugé plus noble.",
    emoji: '👑',
    category: 'histoire',
  },
  {
    id: 'f05',
    fact: "La classification des vins de Bordeaux de 1855 n'a été modifiée qu'une seule fois, en 1973, pour promouvoir Mouton Rothschild en Premier Grand Cru.",
    emoji: '📜',
    category: 'histoire',
  },
  // Terroir
  {
    id: 'f06',
    fact: "Un même cépage planté à quelques mètres d'écart peut donner des vins totalement différents. C'est tout l'enjeu du terroir bourguignon.",
    emoji: '🗺️',
    category: 'terroir',
  },
  {
    id: 'f07',
    fact: "Les vignes de Chablis poussent sur des sols kimméridgiens — des calcaires marins remplis de fossiles d'huîtres vieux de 150 millions d'années. D'où ses arômes iodés.",
    emoji: '🦪',
    category: 'terroir',
  },
  {
    id: 'f08',
    fact: "Une vigne doit souffrir pour faire du grand vin. Les racines s'enfoncent parfois à plus de 20 mètres dans le sol pour chercher l'eau.",
    emoji: '🌱',
    category: 'terroir',
  },
  {
    id: 'f09',
    fact: "Le vignoble champenois est le plus septentrional de France. Ce climat frais est indispensable pour l'acidité qui donne aux Champagnes leur vivacité.",
    emoji: '❄️',
    category: 'terroir',
  },
  {
    id: 'f10',
    fact: "Les Climats de Bourgogne sont inscrits au patrimoine mondial de l'UNESCO depuis 2015, au même titre que Versailles.",
    emoji: '🏛️',
    category: 'terroir',
  },
  // Cépages
  {
    id: 'f11',
    fact: "Il existe plus de 10 000 variétés de raisins dans le monde, mais seulement une centaine sont utilisées pour faire du vin commercialisé.",
    emoji: '🍇',
    category: 'cepage',
  },
  {
    id: 'f12',
    fact: "Le Pinot Noir est l'un des cépages les plus capricieux au monde. Il est tellement difficile à cultiver qu'on l'appelle la 'heartbreak grape'.",
    emoji: '💔',
    category: 'cepage',
  },
  {
    id: 'f13',
    fact: "Le Chardonnay est le cépage blanc le plus planté dans le monde. C'est aussi l'un des plus neutres — c'est le terroir et le vigneron qui lui donnent son caractère.",
    emoji: '🌍',
    category: 'cepage',
  },
  {
    id: 'f14',
    fact: "Le Malbec est presque disparu de son Cahors natal mais a trouvé une seconde vie en Argentine, où il est devenu le cépage national.",
    emoji: '🇦🇷',
    category: 'cepage',
  },
  {
    id: 'f15',
    fact: "Le Riesling peut vieillir 50 ans et plus. Certains vieux Rieslings développent des arômes de pétrole — considérés comme un signe de grande qualité.",
    emoji: '⛽',
    category: 'cepage',
  },
  // Dégustation
  {
    id: 'f16',
    fact: "Le nez humain peut distinguer plus de 1 trillion d'odeurs différentes, mais un œnologue entraîné ne reconnaît en pratique que 200 à 300 arômes en dégustation.",
    emoji: '👃',
    category: 'degustation',
  },
  {
    id: 'f17',
    fact: "L'acidité du vin stimule la salivation, ce qui explique pourquoi un Chablis s'accorde si bien avec des huîtres — l'acide et l'iode se complètent.",
    emoji: '🤤',
    category: 'degustation',
  },
  {
    id: 'f18',
    fact: "La température de service change radicalement le profil d'un vin. Un rouge servi trop chaud (>18°C) aura un alcool dominant et semblera lourd.",
    emoji: '🌡️',
    category: 'degustation',
  },
  {
    id: 'f19',
    fact: "Agiter son verre (swirler) oxygène le vin et libère les arômes volatils. Cela peut transformer complètement la perception d'un vin fermé.",
    emoji: '🌀',
    category: 'degustation',
  },
  {
    id: 'f20',
    fact: "Les tanins du vin rouge se lient aux protéines. C'est pour ça qu'un rouge tannique s'adoucit avec un steak — les protéines de la viande 'absorbent' les tanins.",
    emoji: '🥩',
    category: 'degustation',
  },
  // Culture
  {
    id: 'f21',
    fact: "En France, on produit environ 7 milliards de bouteilles de vin par an. C'est environ 100 bouteilles par seconde.",
    emoji: '🏭',
    category: 'culture',
  },
  {
    id: 'f22',
    fact: "La plus grande bouteille de vin s'appelle un Melchisédech. Elle contient 30 litres — soit l'équivalent de 40 bouteilles normales.",
    emoji: '🍾',
    category: 'culture',
  },
  {
    id: 'f23',
    fact: "Le Romanée-Conti, le vin le plus cher du monde, est produit sur une parcelle de seulement 1,8 hectare. Une bouteille peut valoir plus de 30 000 €.",
    emoji: '💎',
    category: 'culture',
  },
  {
    id: 'f24',
    fact: "En Géorgie (le pays), des jarres en terre cuite appelées 'qvevri' sont utilisées pour faire du vin depuis 8 000 ans. C'est la plus vieille méthode de vinification connue.",
    emoji: '🇬🇪',
    category: 'culture',
  },
  // Science
  {
    id: 'f25',
    fact: "Le resveratrol, un antioxydant présent dans le vin rouge, est étudié pour ses effets potentiels sur la longévité. Mais il faudrait boire 1 000 verres par jour pour les doses utilisées en labo.",
    emoji: '🧬',
    category: 'science',
  },
  {
    id: 'f26',
    fact: "Le liège d'un bouchon naturel provient de l'écorce du chêne-liège. Un seul arbre peut être récolté sans être coupé tous les 9 à 12 ans pendant 200 ans.",
    emoji: '🌳',
    category: 'science',
  },
  {
    id: 'f27',
    fact: "La couleur d'un vin rouge vient des anthocyanes, des pigments naturels présents dans la peau du raisin. Elle peut varier du violet vif au brun tuilé selon l'âge.",
    emoji: '🎨',
    category: 'science',
  },
  {
    id: 'f28',
    fact: "Un millésime chaud donne des raisins plus mûrs, donc des vins plus alcoolisés. Le réchauffement climatique a augmenté le degré alcoolique moyen des vins européens de +1 à +2° en 30 ans.",
    emoji: '🌡️',
    category: 'science',
  },
];

/** Retourne un fait aléatoire, différent du précédent */
export function getRandomFact(excludeId?: string): WineFact {
  const pool = excludeId
    ? WINE_FACTS.filter((f) => f.id !== excludeId)
    : WINE_FACTS;
  return pool[Math.floor(Math.random() * pool.length)];
}
