import type { Course } from '@/data/courseTypes';

// ============================================================
// Rovinna — Événement Noël 2026 : Champagne, le vin du Réveillon
// Leçon éphémère (01/12/2026 → 06/01/2027) + badge exclusif.
// Thème : pourquoi le Champagne est le vin de Noël — son histoire,
// sa méthode (la prise de mousse), ses cépages, et les accords
// du Réveillon (huîtres, foie gras, bûche).
// ============================================================

export const CHRISTMAS_2026_COURSE: Course = {
  id: 'christmas_2026',
  title: 'Champagne, le vin de Noël',
  color: '#B71C1C',
  modules: [
    {
      id: 'xmas_histoire',
      title: 'La fête des bulles',
      emoji: '🎄',
      activities: [
        {
          type: 'slide',
          id: 'x_s1',
          emoji: '✨',
          title: 'Le vin qui pète le feu',
          body: 'À Noël, on débouche le Champagne. Mais pourquoi ce vin, et pas un autre ?\n\nParce que le Champagne est né d\'un « défaut » : au XVIIe siècle, les vins de la Champagne fermentaient une seconde fois au printemps, dans la bouteille, sous la pression du gaz. Les bouteilles explosaient, les bouchons sautaient — on appelait ça le « vin du diable ».\n\nDom Pérignon, cellérier de l\'abbaye d\'Hautvillers, a passé sa vie à dompter ces bulles. Résultat : le vin le plus festif du monde, né d\'un accident.',
          highlight: 'Le Champagne : né d\'un défaut, devenu le roi des fêtes',
          tip: 'La légende dit que Dom Pérignon aurait dit « Je bois les étoiles ! ». C\'est faux — mais tellement beau.',
        },
        {
          type: 'map',
          id: 'x_m1',
          question: 'Où naît le vrai Champagne ?',
          mapKey: 'france',
          zones: [
            { id: 'nord', label: 'Normandie' },
            { id: 'bourgogne', label: 'Bourgogne' },
            { id: 'bordeaux', label: 'Bordeaux' },
            { id: 'champagne', label: 'Champagne' },
            { id: 'rhone', label: 'Vallée du Rhône' },
            { id: 'provence', label: 'Provence' },
          ],
          correctId: 'champagne',
          explanation: 'Le Champagne vient de la Champagne, au nord-est de Paris (Reims, Épernay, Aÿ). Seul ce terroir a le droit à l\'AOC Champagne — ailleurs on dit « crémant ».',
        },
        {
          type: 'slide',
          id: 'x_s2',
          emoji: '🌍',
          title: 'Un terroir de craie',
          body: 'Le secret du Champagne, c\'est sa craie. Le sous-sol de la Champagne est un immense bloc de craie blanche, qui garde l\'humidité en été et la chaleur en hiver.\n\nCette craie donne au vin sa minéralité, sa finesse, son acidité vive — et ces bulles si fines qu\'elles semblent danser. C\'est aussi dans cette craie que sont creusées les caves (les « crayères »), à 30 m sous terre, où le Champagne mûrit des années dans le noir et le frais.',
          highlight: 'La craie : le trésor caché du Champagne',
          tip: 'Les crayères de Reims et Épernay sont classées au patrimoine mondial de l\'UNESCO.',
        },
        {
          type: 'qcm',
          id: 'x_q1',
          question: 'Quel est le sous-sol emblématique de la Champagne ?',
          choices: [
            { id: 'a', label: 'Le granit' },
            { id: 'b', label: 'La craie' },
            { id: 'c', label: 'Le calcaire argileux' },
            { id: 'd', label: 'Le schiste' },
          ],
          correctId: 'b',
          explanation: 'La craie : elle stocke l\'eau, régule la température et donne au Champagne sa minéralité et sa finesse.',
        },
      ],
    },
    {
      id: 'x_cepages',
      title: 'Les trois cépages',
      emoji: '🍇',
      activities: [
        {
          type: 'slide',
          id: 'x_s3',
          emoji: '🍇',
          title: 'Chardonnay, Pinot Noir, Pinot Meunier',
          body: 'Le Champagne repose sur trois cépages :\n\n• Chardonnay (blanc) — la finesse, la fraîcheur, les agrumes et la craie. Les Blancs de Blancs sont 100 % Chardonnay.\n• Pinot Noir (noir) — la structure, le corps, les fruits rouges et la vinosité. Le cœur des grands champagnes.\n• Pinot Meunier (noir) — la rondeur, le fruit, la souplesse. L\'âme des assemblages.\n\nUn Champagne, c\'est souvent un assemblage des trois — comme un orchestre de Noël.',
          highlight: 'Trois cépages, un seul orchestre',
          tip: 'Un Blanc de Noirs = 100 % Pinot Noir et/ou Meunier (pas de Chardonnay).',
        },
        {
          type: 'pair',
          id: 'x_p1',
          instruction: 'Associe chaque cépage à son apport.',
          pairs: [
            { id: 'p0', left: 'Chardonnay', right: 'Finesse & craie' },
            { id: 'p1', left: 'Pinot Noir', right: 'Structure & fruit rouge' },
            { id: 'p2', left: 'Pinot Meunier', right: 'Rondeur & souplesse' },
          ],
        },
        {
          type: 'fill',
          id: 'x_f1',
          instruction: 'Complète.',
          sentence: 'Un Champagne 100 % Chardonnay s\u2019appelle un ___.',
          options: ['Blanc de Noirs', 'Blanc de Blancs', 'Rosé de Saignée', 'Brut Nature'],
          correctAnswer: 'Blanc de Blancs',
          explanation: 'Blanc de Blancs = blanc de cépages blancs (Chardonnay). L\'inverse : Blanc de Noirs = cépages noirs vinifiés en blanc.',
        },
        {
          type: 'spot',
          id: 'x_sp1',
          question: 'Quel cépage est blanc (et non noir) ?',
          cards: [
            { id: 'a', emoji: '⚪', label: 'Chardonnay' },
            { id: 'b', emoji: '🔴', label: 'Pinot Noir' },
            { id: 'c', emoji: '🔴', label: 'Pinot Meunier' },
            { id: 'd', emoji: '🔴', label: 'Pinot Noir' },
          ],
          correctId: 'a',
          explanation: 'Seul le Chardonnay est un cépage blanc. Les deux Pinots sont noirs (vinifiés en blanc pour le Champagne).',
        },
      ],
    },
    {
      id: 'x_methode',
      title: 'La méthode champenoise',
      emoji: '🍾',
      activities: [
        {
          type: 'slide',
          id: 'x_s4',
          emoji: '🍾',
          title: 'La prise de mousse',
          body: 'Comment naissent les bulles ? Par la méthode champenoise (ou traditionnelle) :\n\n1. On fait un vin tranquille (la « cuvée »).\n2. On ajoute du sucre et des levures (la « liqueur de tirage »), et on bouche la bouteille.\n3. La seconde fermentation crée le gaz carbonique — piégé dans la bouteille, il se dissout dans le vin : les bulles naissent.\n4. Le vin vieillit sur ses lies (mois, années) : il gagne en complexité (brioche, pain grillé).\n5. On dégorge (on éjecte le dépôt), on ajoute la liqueur d\'expédition (dosage), et on rebouche.\n\nC\'est ce long travail qui fait du Champagne un vin de patience — et de fête.',
          highlight: 'Deux fermentations, des années de cave : la patience fait la fête',
          tip: 'Plus le Champagne vieillit sur lies, plus il est complexe (brioche, miel, noisette).',
        },
        {
          type: 'sort',
          id: 'x_so1',
          instruction: 'VRAI ou FAUX — le Champagne.',
          cards: [
            { id: 't1', statement: 'Le Champagne fermente deux fois.', isTrue: true, explanation: 'VRAI. Une fois en cuve, une fois en bouteille (prise de mousse).' },
            { id: 't2', statement: 'Les bulles viennent d\'un gaz injecté.', isTrue: false, explanation: 'FAUX. Elles viennent de la fermentation naturelle en bouteille.' },
            { id: 't3', statement: 'Le dégorgement enlève le dépôt de levures.', isTrue: true, explanation: 'VRAI. On éjecte le dépôt avant de reboucher.' },
            { id: 't4', statement: 'Un Champagne Brut est très sucré.', isTrue: false, explanation: 'FAUX. Brut = peu de sucre ajouté (dosage). Le plus sucré, c\'est le Doux.' },
          ],
        },
        {
          type: 'slide',
          id: 'x_s5',
          emoji: '🌡️',
          title: 'Le dosage : du plus sec au plus sucré',
          body: 'Le dosage, c\'est le sucre ajouté au dégorgement. Il définit le style :\n\n• Brut Nature / Zero Dosage : 0 à 3 g/L (le plus sec, le plus pur)\n• Extra Brut : 0 à 6 g/L\n• Brut : jusqu\'à 12 g/L (le plus courant)\n• Extra Dry : 12 à 17 g/L\n• Sec : 17 à 32 g/L\n• Demi-Sec : 32 à 50 g/L (pour le dessert)\n• Doux : plus de 50 g/L\n\nÀ Noël, le Brut accompagne tout le repas ; le Demi-Sec va sur la bûche.',
          highlight: 'Brut pour le repas, Demi-Sec pour le dessert',
          tip: 'Un Brut Nature révèle le terroir sans masque — à réserver aux amateurs.',
        },
        {
          type: 'qcm',
          id: 'x_q2',
          question: 'Quel dosage est le plus courant en Champagne ?',
          choices: [
            { id: 'a', label: 'Brut Nature' },
            { id: 'b', label: 'Brut' },
            { id: 'c', label: 'Doux' },
            { id: 'd', label: 'Demi-Sec' },
          ],
          correctId: 'b',
          explanation: 'Le Brut (jusqu\'à 12 g/L) est le style le plus répandu et le plus polyvalent.',
        },
      ],
    },
    {
      id: 'x_reveillon',
      title: 'Le Réveillon',
      emoji: '🍽️',
      activities: [
        {
          type: 'slide',
          id: 'x_s6',
          emoji: '🦪',
          title: 'Les accords du Réveillon',
          body: 'Le Champagne est le champion des accords festifs :\n\n• Huîtres et fruits de mer — le Brut minéral (Blanc de Blancs) est magique.\n• Foie gras — un Champagne rosé ou un Demi-Sec équilibre le gras.\n• Saumon fumé et blinis — le Brut classique.\n• Volaille (chapon, dinde) — un Champagne à dominante Pinot Noir.\n• Bûche et chocolat — Demi-Sec ou Rosé.\n\nRègle d\'or : plus le plat est gras ou sucré, plus le Champagne doit être dosé (Brut → Demi-Sec).',
          highlight: 'Brut pour les huîtres, Demi-Sec pour la bûche',
          tip: 'Servir à 8-10 °C, dans des flûtes ou des verres à vin blanc — jamais glacé.',
        },
        {
          type: 'qcm',
          id: 'x_q3',
          question: 'Quel Champagne avec une bûche de Noël ?',
          choices: [
            { id: 'a', label: 'Brut Nature' },
            { id: 'b', label: 'Brut' },
            { id: 'c', label: 'Demi-Sec' },
            { id: 'd', label: 'Extra Brut' },
          ],
          correctId: 'c',
          explanation: 'Le Demi-Sec (32-50 g/L) a le sucre nécessaire pour accompagner un dessert comme la bûche.',
        },
        {
          type: 'sort',
          id: 'x_so2',
          instruction: 'VRAI ou FAUX — service et dégustation.',
          cards: [
            { id: 'u1', statement: 'On sert le Champagne à 8-10 °C.', isTrue: true, explanation: 'VRAI. Trop froid, on perd les arômes ; trop chaud, les bulles s\'échappent.' },
            { id: 'u2', statement: 'Une flûte étroite est idéale pour les arômes.', isTrue: false, explanation: 'FAUX. Un verre à vin blanc (plus ouvert) révèle mieux les arômes.' },
            { id: 'u3', statement: 'Le bouchon doit être débouché avec un « pop » sonore.', isTrue: false, explanation: 'FAUX. Le vrai geste : un léger soupir (« le baiser de la veuve »).' },
            { id: 'u4', statement: 'Un Champagne peut vieillir plusieurs années.', isTrue: true, explanation: 'VRAI. Surtout les millésimés et les grandes cuvées.' },
          ],
        },
        {
          type: 'slide',
          id: 'x_s7',
          emoji: '🏰',
          title: 'Les grandes maisons',
          body: 'Les maisons historiques de la Champagne :\n\n• Moët & Chandon (Épernay) — la plus grande, le Dom Pérignon.\n• Veuve Clicquot — la grande dame, le Yellow Label.\n• Ruinart — la plus ancienne (1729), maître du Chardonnay.\n• Krug — l\'excellence, le Grande Cuvée.\n• Bollinger — le Pinot Noir, le Champagne de James Bond.\n• Taittinger — l\'élégance, les Comtes de Champagne.\n\nEt les vignerons (RM) : des petits producteurs qui font tout de A à Z — souvent les meilleurs rapports qualité-prix.',
          highlight: 'Les grandes maisons et les vignerons (RM) : deux mondes, un même terroir',
          tip: 'Cherche « RM » (Récoltant-Manipulant) sur l\'étiquette : le vin est fait par celui qui cultive.',
        },
        {
          type: 'qcm',
          id: 'x_q4',
          question: 'Quelle maison est la plus ancienne de Champagne (1729) ?',
          choices: [
            { id: 'a', label: 'Moët & Chandon' },
            { id: 'b', label: 'Ruinart' },
            { id: 'c', label: 'Krug' },
            { id: 'd', label: 'Veuve Clicquot' },
          ],
          correctId: 'b',
          explanation: 'Ruinart, fondée en 1729 — la plus ancienne maison de Champagne encore en activité.',
        },
      ],
    },
  ],
};
