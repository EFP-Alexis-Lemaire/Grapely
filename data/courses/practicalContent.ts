// ============================================================
// Rovinna — Contenu "En pratique"
// Remplace les anciens modules « Test final » dans tous les cours.
// Chaque entrée fournit un accord, une température et un geste
// de service adaptés à la région.
// ============================================================

export interface PracticalSpec {
  /** Accord mets-vin mis en avant dans le slide. */
  pairing: string;
  /** Plage de température de service. */
  temperature: string;
  /** Geste concret du sommelier (impratif court). */
  gesture: string;
  /** Version courte de l'accord, pour la carte à choisir. */
  dish: string;
}

export const PRACTICAL_CONTENT: Record<string, PracticalSpec> = {
  bases: {
    pairing: 'fromage de chèvre frais ou une volaille rôtie',
    temperature: '8-10 °C pour un blanc, 16-18 °C pour un rouge',
    gesture: 'Compare deux vins du même cépage avant d\'en parler',
    dish: 'Un fromage de chèvre frais',
  },
  bourgogne: {
    pairing: 'un boeuf bourguignon ou une volaille aux champignons',
    temperature: '14-16 °C pour un Pinot Noir, 10-12 °C pour un Chablis',
    gesture: 'Sers le Pinot dans un verre large et carafe 20 minutes',
    dish: 'Un boeuf bourguignon',
  },
  bordeaux: {
    pairing: 'une côte de boeuf grillée (rive gauche) ou un agneau (rive droite)',
    temperature: '16-18 °C, avec une carafe de 30 min pour un vin jeune',
    gesture: 'Repère la rive sur l\'étiquette avant de commander',
    dish: 'Une côte de boeuf grillée',
  },
  champagne: {
    pairing: 'des huîtres, des amuse-bouches ou un fromage doux',
    temperature: '8-10 °C',
    gesture: 'Ouvre au dernier moment en maintenant le bouchon',
    dish: 'Une assiette d\'huîtres',
  },
  alsace: {
    pairing: 'une choucroute garnie ou un munster',
    temperature: '8-10 °C',
    gesture: 'Lis le cépage sur l\'étiquette : Riesling, Gewurztraminer, Pinot Gris',
    dish: 'Une choucroute garnie',
  },
  loire: {
    pairing: 'un chèvre chaud avec un Sancerre, ou une andouillette avec un Chinon',
    temperature: '10-12 °C pour le blanc, 15-16 °C pour le rouge',
    gesture: 'Sers le Sauvignon frais, mais jamais glacé',
    dish: 'Un chèvre chaud',
  },
  rhone: {
    pairing: 'un gigot d\'agneau, une daube ou des légumes grillés',
    temperature: '16-18 °C',
    gesture: 'Carafe une Syrah jeune pour libérer les fruits noirs',
    dish: 'Un gigot d\'agneau',
  },
  beaujolais: {
    pairing: 'une charcuterie, un poulet rôti ou un cru du Beaujolais sur poisson',
    temperature: '13-14 °C, légèrement rafraîchi',
    gesture: 'Sers le Beaujolais plus frais qu\'un grand rouge',
    dish: 'Une charcuterie et un poulet rôti',
  },
  provence: {
    pairing: 'une salade de tomates, des poissons grillés ou une bouillabaisse',
    temperature: '8-10 °C pour le rosé',
    gesture: 'Choisis un rosé clair et sec pour les fruits de mer',
    dish: 'Une salade de tomates',
  },
  languedoc: {
    pairing: 'un cassoulet, des grillades ou un fromage de brebis',
    temperature: '16-18 °C',
    gesture: 'Cherche la mention du terroir sur la contre-étiquette',
    dish: 'Un cassoulet',
  },
  sud_ouest: {
    pairing: 'un confit de canard, un magret ou une salade de gésiers',
    temperature: '16-18 °C',
    gesture: 'Carafe un Madiran ou un Cahors avant de servir',
    dish: 'Un confit de canard',
  },
  jura: {
    pairing: 'un comté affiné, ou un vin jaune avec des morilles',
    temperature: '12-14 °C pour le blanc, 14-16 °C pour le rouge',
    gesture: 'Sers le vin jaune dans un petit verre, à 14 °C',
    dish: 'Du comté affiné',
  },
  italie: {
    pairing: 'des pâtes, une pizza ou un osso buco',
    temperature: '16-18 °C pour le rouge, 10-12 °C pour le blanc',
    gesture: 'Commande un vin de la même région que ton plat',
    dish: 'Des pâtes au ragù',
  },
  toscane: {
    pairing: 'une bistecca alla fiorentina ou des pâtes au ragù',
    temperature: '16-18 °C',
    gesture: 'Décante un Chianti Classico jeune avant le repas',
    dish: 'Une côte de boeuf toscane',
  },
  venetie: {
    pairing: 'un risotto, une polenta ou des fruits de mer',
    temperature: '10-12 °C',
    gesture: 'Prosecco en apéritif, Amarone après le repas',
    dish: 'Un risotto aux fruits de mer',
  },
  espagne: {
    pairing: 'des tapas, du jambon ibérique ou une paella',
    temperature: '14-16 °C',
    gesture: 'Sers un Rioja jeune après 20 minutes de carafe',
    dish: 'Des tapas et du jambon ibérique',
  },
  priorat: {
    pairing: 'des grillades, des fruits de mer ou un fromage affiné',
    temperature: '16-18 °C',
    gesture: 'Carafe 30 min et cherche la minéralité du llicorella',
    dish: 'Des grillades',
  },
  portugal: {
    pairing: 'un bacalhau, des sardines grillées ou une feijoada',
    temperature: '14-16 °C',
    gesture: 'Sers le Vinho Verde très frais et bois-le jeune',
    dish: 'Une morue grillée',
  },
  vinho_verde: {
    pairing: 'des fruits de mer ou un poisson grillé',
    temperature: '8-10 °C',
    gesture: 'Ne le garde pas : le Vinho Verde se boit dans l\'année',
    dish: 'Des fruits de mer',
  },
  allemagne: {
    pairing: 'un plat épicé, une saucisse ou un fromage affiné',
    temperature: '8-10 °C',
    gesture: 'Regarde le Prädikat : Kabinett sec, Spätlese plus doux',
    dish: 'Un plat épicé',
  },
  rheingau: {
    pairing: 'un plat épicé, un fromage ou une tarte à la rhubarbe',
    temperature: '8-10 °C',
    gesture: 'Choisis le degré de douceur selon le plat',
    dish: 'Un fromage affiné',
  },
  californie: {
    pairing: 'un steak grillé, un burger ou des tacos',
    temperature: '16-18 °C',
    gesture: 'Laisse respirer un Cabernet jeune 30 minutes',
    dish: 'Un steak grillé',
  },
  oregon: {
    pairing: 'un saumon grillé, un champignon rôti ou une volaille',
    temperature: '14-16 °C',
    gesture: 'Sers le Pinot Noir à 15 °C, pas plus chaud',
    dish: 'Un saumon grillé',
  },
  argentine_chili: {
    pairing: 'un asado, des empanadas ou une viande grillée',
    temperature: '16-18 °C',
    gesture: 'Malbec + viande rouge : l\'accord à retenir',
    dish: 'Une viande grillée',
  },
  australie_nz: {
    pairing: 'un poisson grillé, un curry doux ou une viande grillée',
    temperature: '14-16 °C',
    gesture: 'Shiraz sur la viande, Sauvignon Blanc sur le poisson',
    dish: 'Un poisson grillé',
  },
  halloween_2026: {
    pairing: 'un fromage, des fruits secs ou un plat épicé',
    temperature: '14-16 °C',
    gesture: 'Sers en petit verre et goûte avant d\'ajouter quoi que ce soit',
    dish: 'Un plateau de fromages',
  },
  christmas_2026: {
    pairing: 'une dinde rôtie, un fromage affiné ou un dessert au chocolat',
    temperature: '14-16 °C',
    gesture: 'Ouvre la bouteille juste avant le repas',
    dish: 'Une dinde rôtie',
  },
  sicile: {
    pairing: 'une pasta alla Norma, des fruits de mer ou un cannoli',
    temperature: '14-16 °C',
    gesture: 'Nero d\'Avola sur la viande, Etna blanc sur le poisson',
    dish: 'Une pasta alla Norma',
  },
  lisbonne: {
    pairing: 'un bacalhau à brás, des sardines ou des pastéis de nata',
    temperature: '12-14 °C',
    gesture: 'Sers le vin de la même rive du Tage que ton plat',
    dish: 'Un bacalhau à brás',
  },
  jerez: {
    pairing: 'du jambon ibérique, des tapas, un fromage ou un chocolat noir',
    temperature: '12-14 °C pour un Fino, 16-18 °C pour un Oloroso',
    gesture: 'Sers le Fino frais et l\'Oloroso à température ambiante',
    dish: 'Du jambon ibérique',
  },
  tokaj: {
    pairing: 'un fromage bleu, une tarte aux fruits ou du foie gras',
    temperature: '10-12 °C',
    gesture: 'Sers l\'Aszú en très petit verre',
    dish: 'Un fromage bleu',
  },
  santorin: {
    pairing: 'une salade grecque, des fruits de mer ou un fromage local',
    temperature: '10-12 °C',
    gesture: 'Assyrtico sur le poisson, volumes tranquilles sur la viande',
    dish: 'Une salade grecque',
  },
  georgie: {
    pairing: 'des khinkali, un fromage en saumure ou une viande grillée',
    temperature: '14-16 °C',
    gesture: 'Sers le rouge géorgien à 16 °C, dans un petit verre',
    dish: 'Des khinkali',
  },
};

export function getPracticalContent(id: string, title: string): PracticalSpec {
  return PRACTICAL_CONTENT[id] ?? {
    pairing: `un plat de ${title} simple, du pain et du fromage`,
    temperature: '14-16 °C',
    gesture: 'Goûte avant d\'ajouter du sel ou du poivre',
    dish: 'Un plat local simple',
  };
}
