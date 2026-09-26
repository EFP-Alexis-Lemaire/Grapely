export interface WineSuggestion {
  name: string;
  note: string;
}

export const GENERIC_SUGGESTIONS: WineSuggestion[] = [
  {
    name: 'Un vin que tu aimes déjà',
    note: 'Parfait : on apprend à décrire ce que tu apprécies sans le savoir.',
  },
  {
    name: 'Un rouge souple (Merlot, Gamay, Pinot)',
    note: 'Accessible, fruité et idéal pour démarrer le vocabulaire du vin.',
  },
  {
    name: 'Un blanc sec (Sauvignon, Chardonnay)',
    note: 'Des arômes francs et une acidité qu\'on repère facilement.',
  },
  {
    name: 'Un vin de ta région',
    note: 'Découvrir ce qui pousse près de chez toi, c\'est le meilleur apprentissage.',
  },
];

export const WINE_SUGGESTIONS: Record<string, WineSuggestion[]> = {
  bourgogne: [
    { name: 'Chablis Premier Cru', note: 'Chardonnay minéral. Compare la finesse et la fraîcheur.' },
    { name: 'Puligny-Montrachet', note: 'Blanc de grande race : noisette, beurre, longueur.' },
    { name: 'Pinot Noir de la Côte de Nuits', note: 'Le grand rouge bourguignon : cerise, sous-bois, délicatesse.' },
    { name: 'Crémant de Bourgogne', note: 'Le retour des bulles de la région, un excellent accord.' },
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
  ],
  priorat: [
    { name: 'Priorat DOCa', note: 'Grenache et Carignan sur schistes : noir, minéral, puissant.' },
  ],
  portugal: [
    { name: 'Douro DOC sec', note: 'Un rouge sec du Douro : Touriga National et épices.' },
    { name: 'Porto Tawny', note: 'Le mutage : noix, fruits secs, une leçon en soi.' },
    { name: 'Porto Vintage', note: 'Le grand cru de Porto, concentré et jeune.' },
  ],
  vinho_verde: [
    { name: 'Alvarinho de Monção', note: 'Le roi blanc du Minho : salin, frais, intense.' },
    { name: 'Vinho Verde rosé', note: 'Une petite touche fruitée et légère pour varier.' },
  ],
  allemagne: [
    { name: 'Riesling Kabinett', note: 'Le sec à demi-sec sur ardoise : citron, minéralité.' },
    { name: 'Riesling Spätlese', note: 'Un cran au-dessus : plus de richesse et de longueur.' },
  ],
  rheingau: [
    { name: 'Riesling du Rheingau (Johannisberg)', note: 'Le Riesling de la rive sud du Rhin, sec et racé.' },
    { name: 'Spätburgunder d\'Assmannshausen', note: 'Le Pinot Noir allemand des grands sites.' },
  ],
  californie: [
    { name: 'Napa Cabernet Sauvignon', note: 'Concentré, boisé, le style américain assumé.' },
    { name: 'Pinot Noir de Sonoma', note: 'Plus frais et délicat, le contrepoint de Napa.' },
    { name: 'Zinfandel', note: 'Un cépage historique : fruits noirs confiturés.' },
  ],
  oregon: [
    { name: 'Pinot Noir de la Willamette', note: 'Le pont avec la Bourgogne : fraîcheur et fruits rouges.' },
  ],
  argentine_chili: [
    { name: 'Malbec de Mendoza', note: 'Violette, générosité andine, tanins souples.' },
    { name: 'Carmenère du Chili', note: 'Le cépage miraculé : poivron rouge, fruits noirs.' },
    { name: 'Sauvignon de la côte chilienne', note: 'Un blanc du Pacifique, frais et aromatique.' },
  ],
  australie_nz: [
    { name: 'Shiraz de Barossa', note: 'La Syrah solaire : fruits noirs, chêne, puissance.' },
    { name: 'Sauvignon de Marlborough', note: 'Fruit de la passion et buis : le style néo-zélandais.' },
  ],
  libre: GENERIC_SUGGESTIONS,
};

export function getWineSuggestions(courseId: string): WineSuggestion[] {
  return WINE_SUGGESTIONS[courseId] ?? GENERIC_SUGGESTIONS;
}