export interface WineSuggestion {
  name: string;
  note: string;
}

export const GENERIC_SUGGESTIONS: WineSuggestion[] = [
  { name: 'Un rouge souple (Merlot, Gamay)', note: '10-15 € · fruité, accessible, idéal pour démarrer.' },
  { name: 'Un blanc sec (Sauvignon, Chardonnay)', note: '12-18 € · arômes francs, acidité repérable.' },
  { name: 'Un vin de ta région', note: '8-15 € · découvrir ce qui pousse près de chez toi.' },
];

export const WINE_SUGGESTIONS: Record<string, WineSuggestion[]> = {
  bourgogne: [
    { name: 'Chablis Premier Cru', note: 'Chardonnay minéral. Compare la finesse et la fraîcheur.' },
    { name: 'Puligny-Montrachet', note: 'Blanc de grande race : noisette, beurre, longueur.' },
    { name: 'Pinot Noir de la Côte de Nuits', note: 'Le grand rouge bourguignon : cerise, sous-bois, délicatesse.' },
    { name: 'Crémant de Bourgogne', note: 'Le retour des bulles de la région, un excellent accord.' },
  ],
  bases: [
    { name: 'Un rouge souple (Merlot, Gamay)', note: '10-15 € · fruité, accessible, idéal pour démarrer.' },
    { name: 'Un blanc sec (Sauvignon, Chardonnay)', note: '12-18 € · arômes francs, acidité repérable.' },
    { name: 'Un vin de ta région', note: '8-15 € · découvrir ce qui pousse près de chez toi.' },
  ],
  degustation: [
    { name: 'Muscadet Sèvre-et-Maine sur lie', note: '8-12 € · acidité vive, finale saline : le vin-école de la fraîcheur.' },
    { name: 'Bourgogne Pinot Noir (Louis Jadot)', note: '15-25 € · robe rubis, tanins fins : parfait pour décrire la structure.' },
    { name: 'Sauternes (demi-bouteille)', note: '20-30 € · liquoreux équilibré : l\'exercice idéal pour le duo sucre / acidité.' },
  ],
  accords: [
    { name: 'Sancerre blanc', note: '15-22 € · Sauvignon vif : chèvre, asperges, salade bien assaisonnée.' },
    { name: 'Cru du Beaujolais (Fleurie ou Morgon)', note: '15-25 € · fruit et tanins souples : charcuterie, volaille, champignons.' },
    { name: 'Banyuls ou Porto ruby', note: '15-30 € · vin doux : chocolat noir et fromage persillé.' },
  ],
  bordeaux: [
    { name: 'Château classé du Médoc', note: 'Cabernet Sauvignon : tanins, cassis, la rive gauche.' },
    { name: 'Pomerol ou Saint-Émilion', note: 'Merlot : plus rond, velouté, la rive droite.' },
    { name: 'Blanc de Graves', note: 'Un blanc sec bordelais : Sauvignon et Sémillon frais.' },
    { name: 'Sauternes', note: 'Un liquoreux hors norme pour finir en douceur.' },
  ],
  champagne: [
    { name: 'Brut sans année', note: 'L\'entrée en matière parfaite : équilibre bulles + brioche.' },
    { name: 'Blanc de Blancs', note: '100% Chardonnay : la finesse et l\'acidité signature.' },
    { name: 'Blanc de Noirs', note: 'Pinot Noir seul : plus de corps, de fruits rouges.' },
    { name: 'Rosé de Champagne', note: 'Le mariage bulles + fruits rouges, étonnant.' },
  ],
  alsace: [
    { name: 'Riesling', note: 'Sécheresse, minéralité, agrumes : le cépage roi d\'Alsace.' },
    { name: 'Gewurztraminer', note: 'Litchi, rose, épices : l\'aromatique maximale.' },
    { name: 'Pinot Gris', note: 'Rond et puissant, entre sec et moelleux.' },
    { name: 'Crémant d\'Alsace', note: 'Les bulles alsaciennes, souvent une belle affaire.' },
  ],
  rhone: [
    { name: 'Côte-Rôtie ou Hermitage', note: 'Le Rhône Nord : Syrah fraîche, poivre, violette.' },
    { name: 'Châteauneuf-du-Pape', note: 'Le Rhône Sud : Grenache généreux, garrigue.' },
    { name: 'Blanc des Côtes du Rhône', note: 'Un blanc généreux pour varier les plaisirs.' },
    { name: 'Beaumes-de-Venise', note: 'Le liquoreux du Rhône Sud, à déguster frais.' },
  ],
  loire: [
    { name: 'Sancerre ou Pouilly-Fumé', note: 'Sauvignon : cassis, buis, pierre à fusil.' },
    { name: 'Vouvray (Chenin)', note: 'Sec à moelleux selon le millésime, le tube de la Loire.' },
    { name: 'Muscadet', note: 'Le Melon de Bretagne : simple, salin, parfait avec les huîtres.' },
    { name: 'Chinon (Cabernet Franc)', note: 'Rouge léger, poivré, fruits rouges.' },
  ],
  beaujolais: [
    { name: 'Morgon', note: 'Le Gamay le plus structuré, fruits noirs et longueur.' },
    { name: 'Fleurie', note: 'Le plus floral et élégant des crus du Beaujolais.' },
    { name: 'Saint-Amour', note: 'Cépage Gamay, joli et facile à apprécier.' },
    { name: 'Crus du Beaujolais en général', note: 'Avec ou sans glacière, à toi de tester !' },
  ],
  provence: [
    { name: 'Rosé de Provence (pâle)', note: 'Le rosé emblématique : délicat, sec, méditerranéen.' },
    { name: 'Bandol rouge', note: 'Mourvèdre : puissant, épicé, vieillit magnifiquement.' },
    { name: 'Côtes de Provence Sainte-Victoire', note: 'Un rosé tendance pour comparer les styles.' },
  ],
  languedoc: [
    { name: 'Pic Saint-Loup', note: '12-18 € · Syrah, garrigue, fraîcheur' },
    { name: 'Faugères', note: '10-16 € · schistes, minéral' },
    { name: 'Corbières', note: '8-14 € · Carignan, Garrigue' },
  ],
  sud_ouest: [
    { name: 'Madiran', note: '15-25 € · Tannat, puissant' },
    { name: 'Cahors', note: '12-20 € · Malbec, noir' },
    { name: 'Jurançon sec', note: '12-18 € · Gros Manseng, vif' },
  ],
  jura: [
    { name: 'Arbois (Poulsard/Trousseau)', note: '18-28 € · rouge léger, oxydatif' },
    { name: 'Vin jaune', note: '40-70 € · Savagnin, noix, longueur' },
    { name: 'Crémant du Jura', note: '12-18 € · bulles jurassiennes' },
  ],
  italie: [
    { name: 'Barolo DOCG', note: 'Nebbiolo : tanins fins, rose fané, longueur légendaire.' },
    { name: 'Barbaresco DOCG', note: 'Le cousin plus élégant et précoce du Barolo.' },
    { name: 'Barbera d\'Alba', note: 'Le rouge quotidien du Piémont : souple et gourmand.' },
  ],
  toscane: [
    { name: 'Chianti Classico', note: 'Sangiovese : cerise, terre, le classique toscan.' },
    { name: 'Brunello di Montalcino', note: 'Le Sangiovese le plus puissant et long.' },
    { name: 'Bolgheri Sassicaia ou autre Super Tuscan', note: 'Le moderne toscan, élevé et complexe.' },
  ],
  venetie: [
    { name: 'Valpolicella ou Amarone', note: 'Du léger fruité au puissant Amarone appassito.' },
    { name: 'Soave', note: 'Un blanc sec de Garganega, facile et minéral.' },
    { name: 'Prosecco DOC', note: 'Le bulles tendance : frais, léger, en apéritif.' },
  ],
  espagne: [
    { name: 'Rioja Crianza ou Reserva', note: 'Tempranillo élevé en barrique : vanille et fruits rouges.' },
    { name: 'Gran Reserva Rioja', note: 'L\'élevage long, l\'élégance espagnole avec l\'âge.' },
    { name: 'Albariño de Rías Baixas', note: 'Blanc frais et salin de Galice.' },
  ],
  priorat: [
    { name: 'Priorat DOCa', note: 'Grenache et Carignan sur schistes : noir, minéral, puissant.' },
    { name: 'Montsant', note: 'Le voisin accessible du Priorat.' },
    { name: 'Penedès Cava', note: 'Les bulles catalanes.' },
  ],
  portugal: [
    { name: 'Douro DOC sec', note: 'Un rouge sec du Douro : Touriga National et épices.' },
    { name: 'Porto Tawny', note: 'Le mutage : noix, fruits secs, une leçon en soi.' },
    { name: 'Porto Vintage', note: 'Le grand cru de Porto, concentré et jeune.' },
  ],
  vinho_verde: [
    { name: 'Alvarinho de Monção', note: 'Le roi blanc du Minho : salin, frais, intense.' },
    { name: 'Vinho Verde rosé', note: 'Une petite touche fruitée et légère pour varier.' },
    { name: 'Loureiro', note: 'Blanc floral et citronné.' },
  ],
  allemagne: [
    { name: 'Riesling Kabinett', note: 'Le sec à demi-sec sur ardoise : citron, minéralité.' },
    { name: 'Riesling Spätlese', note: 'Un cran au-dessus : plus de richesse et de longueur.' },
    { name: 'Riesling Auslese', note: 'Plus riche, parfois botrytisé.' },
  ],
  rheingau: [
    { name: 'Riesling du Rheingau (Johannisberg)', note: 'Le Riesling de la rive sud du Rhin, sec et racé.' },
    { name: 'Spätburgunder d\'Assmannshausen', note: 'Le Pinot Noir allemand des grands sites.' },
    { name: 'Riesling Erstes Gewächs', note: 'Le grand cru sec du Rheingau.' },
  ],
  californie: [
    { name: 'Napa Cabernet Sauvignon', note: 'Concentré, boisé, le style américain assumé.' },
    { name: 'Pinot Noir de Sonoma', note: 'Plus frais et délicat, le contrepoint de Napa.' },
    { name: 'Zinfandel', note: 'Un cépage historique : fruits noirs confiturés.' },
  ],
  oregon: [
    { name: 'Pinot Noir de la Willamette', note: 'Le pont avec la Bourgogne : fraîcheur et fruits rouges.' },
    { name: 'Chardonnay de l\'Oregon', note: 'Frais et minéral, style bourguignon.' },
    { name: 'Pinot Gris de l\'Oregon', note: 'Rond et aromatique.' },
  ],
  argentine_chili: [
    { name: 'Malbec de Mendoza', note: 'Violette, générosité andine, tanins souples.' },
    { name: 'Carmenère du Chili', note: 'Le cépage miraculé : poivron rouge, fruits noirs.' },
    { name: 'Sauvignon de la côte chilienne', note: 'Un blanc du Pacifique, frais et aromatique.' },
  ],
  australie_nz: [
    { name: 'Shiraz de Barossa', note: 'La Syrah solaire : fruits noirs, chêne, puissance.' },
    { name: 'Sauvignon de Marlborough', note: 'Fruit de la passion et buis : le style néo-zélandais.' },
    { name: 'Pinot Noir de Central Otago', note: 'Le grand rouge néo-zélandais.' },
  ],
  libre: GENERIC_SUGGESTIONS,
  sicile: [
    { name: 'Etna Rosso', note: '20-30 € · Nerello Mascalese, minéral, altitude' },
    { name: "Nero d'Avola", note: '15-20 € · puissant, fruit noir, épices' },
    { name: 'Cerasuolo di Vittoria', note: "18-25 € · Nero d'Avola + Frappato, fruité" },
  ],
  lisbonne: [
    { name: 'Bucelas (Arinto)', note: '15-20 € · frais, acide, agrumes' },
    { name: 'Colares (Ramisco)', note: '30-45 € · tannique, salin, sur sable' },
    { name: 'Moscatel de Setúbal', note: '15-25 € · muté doux, muscat' },
  ],
  jerez: [
    { name: 'Tío Pepe Fino', note: '12-15 € · sec, salin, sous flor' },
    { name: 'Lustau Amontillado', note: '20-25 € · noisette, oxydatif' },
    { name: 'Pedro Ximénez', note: '15-20 € · doux extrême, dessert' },
  ],
  tokaj: [
    { name: 'Furmint sec', note: '20-25 € · minéral, acide, grande qualité' },
    { name: 'Tokaji Aszú 5 puttonyos', note: '25-35 € · doux, botrytis' },
    { name: 'Tokaji Aszú 6 puttonyos', note: '60-100 € · le plus riche' },
  ],
  santorin: [
    { name: 'Assyrtiko de Santorin', note: '20-30 € · sel, fumée, acidité' },
    { name: 'Nykteri', note: '25-35 € · Assyrtiko élevé en fût' },
    { name: 'Vinsanto', note: '30-45 € · doux, raisins séchés' },
  ],
  georgie: [
    { name: 'Saperavi', note: '15-25 € · teinturier, tanins, garde' },
    { name: 'Rkatsiteli qvevri', note: '18-28 € · ambré, macération' },
    { name: 'Mukuzani', note: '15-25 € · Saperavi, 3 ans de fût' },
  ],
};

export function getWineSuggestions(courseId: string): WineSuggestion[] {
  const list = WINE_SUGGESTIONS[courseId] ?? GENERIC_SUGGESTIONS;
  // 3 suggestions max, correspondant à la leçon (pas de remplissage générique)
  return list.slice(0, 3);
}