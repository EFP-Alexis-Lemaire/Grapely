import type { Course } from '@/data/courseTypes';

// ============================================================
// Grapely — Événement Halloween 2026 : Cahors, le vin noir
// Leçon éphémère (jusqu'au 02/11/2026) + badge exclusif.
// Thème : pourquoi ce vin est le vin d'Halloween — d'où il vient
// (Lot, Cahors), comment il est produit (Malbec, vin noir),
// et la légende qui l'entoure (le diable du Pont Valentré).
// ============================================================

export const HALLOWEEN_2026_COURSE: Course = {
  id: 'halloween_2026',
  title: 'Cahors, le vin noir ensorcelé',
  color: '#E65100',
  modules: [
    {
      id: 'hw_legende',
      title: 'La légende du vin noir',
      emoji: '🎃',
      activities: [
        {
          type: 'slide',
          id: 'hw_s1',
          emoji: '😈',
          title: 'Le pacte du Pont Valentré',
          body: 'À Cahors, le Pont Valentré enjambe le Lot depuis le XIVe siècle. La légende dit que l\'architecte, à court de temps, passa un pacte avec le diable : son âme contre un pont achevé.\n\nRusé, il demanda au diable une dernière tâche impossible — et gagna. Vexé, le diable se venge chaque nuit en descellant une pierre... que les tailleurs remettent chaque matin.\n\nRegarde bien la tour centrale : le diable y est sculpté, accroché à la pierre.',
          highlight: 'Le diable est sculpté sur le Pont Valentré — et il veille sur les vignes',
          tip: 'Cahors fête encore cette légende : la ville est la capitale française des... sorcières ? En tout cas du vin noir.',
        },
        {
          type: 'map',
          id: 'hw_m1',
          question: 'Où se trouve Cahors, le pays du vin noir ?',
          mapKey: 'france',
          zones: [
            { id: 'nord', label: 'Normandie' },
            { id: 'bourgogne', label: 'Bourgogne' },
            { id: 'bordeaux', label: 'Bordeaux' },
            { id: 'sud_ouest', label: 'Sud-Ouest' },
            { id: 'rhone', label: 'Vallée du Rhône' },
            { id: 'provence', label: 'Provence' },
          ],
          correctId: 'sud_ouest',
          explanation: 'Cahors est dans le Lot, au cœur du Sud-Ouest — à l\'est de Bordeaux, entre la Dordogne et le Tarn. Le vignoble serpente le long du Lot sur des terrasses de cailloux.',
        },
        {
          type: 'slide',
          id: 'hw_s2',
          emoji: '🌑',
          title: 'Le « Black Wine » des Anglais',
          body: 'Au Moyen Âge, les Anglais (qui tenaient l\'Aquitaine) adoraient le vin de Cahors pour sa couleur d\'encre : ils l\'appelaient le « Black Wine ».\n\nSa robe est si opaque qu\'on ne voit pas à travers le verre. Les tsars de Russie eux-mêmes en faisaient venir des barriques pour... se teinter le teint ? Non : pour le boire, évidemment. Un vin noir comme la nuit d\'Halloween.',
          highlight: '« Black Wine » : une robe si sombre qu\'on ne voit pas à travers',
          tip: 'C\'est le Malbec — appelé ici Côt ou Auxerrois — qui donne cette encre naturelle.',
        },
        {
          type: 'qcm',
          id: 'hw_q1',
          question: 'Pourquoi le vin de Cahors est-il surnommé le « vin noir » ?',
          choices: [
            { id: 'a', label: 'Il est élevé en fûts noircis au feu' },
            { id: 'b', label: 'Sa robe Malbec est opaque comme de l\u2019encre' },
            { id: 'c', label: 'Il est issu de raisins pourris noirs' },
            { id: 'd', label: 'Il ne se boit que la nuit' },
          ],
          correctId: 'b',
          explanation: 'Le Malbec de Cahors donne un vin à la robe d\'encre, presque noire. C\'est de là que vient le surnom — et sa réputation ensorcelante.',
        },
      ],
    },
    {
      id: 'hw_cepage',
      title: 'Malbec, le Côt maudit ?',
      emoji: '🍇',
      activities: [
        {
          type: 'slide',
          id: 'hw_s3',
          emoji: '🍇',
          title: 'Côt, Auxerrois, Malbec : un seul cépage',
          body: 'Le cépage de Cahors s\'appelle Malbec — mais ici on le nomme Côt (prononce « Cot ») ou Auxerrois.\n\nPetite ironie de l\'histoire : le Malbec argentin de Mendoza, star mondiale, est le petit-fils du Côt cadurcien, emporté en Argentine au XIXe siècle. Le « vampire » est revenu hanter le monde entier depuis Cahors.',
          highlight: 'Le Malbec argentin descend du Côt de Cahors',
          tip: 'L\'AOC Cahors impose au moins 70 % de Malbec dans l\'assemblage.',
        },
        {
          type: 'pair',
          id: 'hw_p1',
          instruction: 'Associe chaque cépage « obscur » du Sud-Ouest à sa région.',
          pairs: [
            { id: 'p0', left: 'Malbec (Côt)', right: 'Cahors' },
            { id: 'p1', left: 'Tannat', right: 'Madiran' },
            { id: 'p2', left: 'Négrette', right: 'Fronton' },
            { id: 'p3', left: 'Petit Manseng', right: 'Jurançon' },
          ],
        },
        {
          type: 'fill',
          id: 'hw_f1',
          instruction: 'Complète.',
          sentence: 'Le cépage roi de Cahors, aussi appelé Côt, est le ___.',
          options: ['Merlot', 'Malbec', 'Syrah', 'Tannat'],
          correctAnswer: 'Malbec',
          explanation: 'Malbec = Côt = Auxerrois. Minimum 70 % dans l\'AOC Cahors, complété de Merlot et Tannat.',
        },
        {
          type: 'spot',
          id: 'hw_sp1',
          question: 'Quel vin est réputé pour sa robe « noire » ?',
          cards: [
            { id: 'a', emoji: '🌑', label: 'Cahors' },
            { id: 'b', emoji: '🌸', label: 'Tavel rosé' },
            { id: 'c', emoji: '🫧', label: 'Prosecco' },
            { id: 'd', emoji: '🍋', label: 'Muscadet' },
          ],
          correctId: 'a',
          explanation: 'Cahors, le vin noir. Les trois autres sont clairs : rosé, bulles, blanc.',
        },
      ],
    },
    {
      id: 'hw_degustation',
      title: 'Déguster l\u2019obscur',
      emoji: '🍷',
      activities: [
        {
          type: 'slide',
          id: 'hw_s4',
          emoji: '👁️',
          title: 'Dans le verre : la nuit en bouteille',
          body: 'Robe : rouge violacé profond, reflets d\'encre, larmes épaisses.\nNez : prune noire, mûre, violette, puis réglisse, poivre, cacao avec l\'élevage.\nBouche : charpentée, tanins fermes jeunes qui s\'affinent en 5 à 10 ans. C\'est un vin de garde, pas un jus de soif.',
          highlight: 'Prune noire, violette, réglisse — et des tanins qui demandent de la patience',
          tip: 'Carafe-le 2 heures avant : le « sort » s\'adoucit à l\'air.',
        },
        {
          type: 'sort',
          id: 'hw_so1',
          instruction: 'VRAI ou FAUX — la légende et le vin.',
          cards: [
            { id: 't1', statement: 'Le diable serait sculpté sur le Pont Valentré de Cahors.', isTrue: true, explanation: 'VRAI. La légende du pacte est sculptée sur la tour centrale.' },
            { id: 't2', statement: 'Le « vin noir » doit sa couleur à de l\u2019encre ajoutée.', isTrue: false, explanation: 'FAUX. Couleur 100 % naturelle du Malbec.' },
            { id: 't3', statement: 'Le Malbec argentin descend du Côt de Cahors.', isTrue: true, explanation: 'VRAI. Emporté en Argentine au XIXe siècle.' },
            { id: 't4', statement: 'Un Cahors se boit toujours dans l\u2019année.', isTrue: false, explanation: 'FAUX. C\'est un vin de garde (5 à 10 ans et plus).' },
          ],
        },
        {
          type: 'slide',
          id: 'hw_s5',
          emoji: '🍽️',
          title: 'Le festin d\u2019Halloween',
          body: 'Un vin noir réclame un festin à sa mesure : agneau rôti à l\'ail, magret de canard aux pruneaux, cassoulet bien mijoté.\n\nEt pour la soirée du 31 ? Citrouille rôtie aux épices, curry d\'agneau, ou un plateau de fromages affinés (Cantal vieux, Roquefort). Le gras et les épices apprivoisent les tanins.',
          highlight: 'Agneau, magret, cassoulet : le gras apprivoise les tanins',
          tip: 'Service à 16-18 °C, carafé. Et une bougie, évidemment.',
        },
        {
          type: 'qcm',
          id: 'hw_q2',
          question: 'Quel plat est l\u2019accord parfait d\u2019un Cahors charpenté ?',
          choices: [
            { id: 'a', label: 'Huîtres nature' },
            { id: 'b', label: 'Agneau rôti à l\u2019ail' },
            { id: 'c', label: 'Salade verte' },
            { id: 'd', label: 'Sorbet citron' },
          ],
          correctId: 'b',
          explanation: 'L\'agneau rôti : protéines et gras pour adoucir les tanins du Malbec. Les autres accords se feraient... ensorceler.',
        },
      ],
    },
    {
      id: 'hw_maisons',
      title: 'Maisons & secrets',
      emoji: '🏰',
      activities: [
        {
          type: 'slide',
          id: 'hw_s6',
          emoji: '🏰',
          title: 'Les maisons du vin noir',
          body: 'Qui produit ce vin d\u2019encre ? Des domaines historiques accrochés aux terrasses du Lot :\n\n• Château Lagrezette — château du XIIe siècle, relancé par Alain-Dominique Perrin (ex-Cartier). Le « grand cru » du village.\n• Château de Haute-Serre — la famille Vigouroux, pionniers de la renaissance de Cahors dans les années 70.\n• Château du Cèdre — les frères Verhaeghe, haute précision, cuvée « GC » taillée pour la garde.\n• Clos Triguedina — la famille Baldès, inventeurs du « vin noir » moderne (la cuvée Prince Probus).',
          highlight: 'Lagrezette, Haute-Serre, Cèdre, Triguedina : les quatre temples',
          tip: 'Cherche la mention « Malbec » à 100 % sur l\u2019étiquette : ce sont les cuvées les plus noires.',
        },
        {
          type: 'slide',
          id: 'hw_s7',
          emoji: '🕯️',
          title: 'Le savais-tu ? (spécial frissons)',
          body: '• Un PAPE de Cahors : Jacques Duèze, né à Cahors en 1244, devenu Jean XXII en Avignon, adorait le vin noir — il en fit planter autour du palais. Le « vin du Pape », c\u2019était du Cahors !\n\n• Le 17 avril, le monde entier fête le Malbec Day : la date de 1853 où le Côt partit conquérir l\u2019Argentine.\n\n• Au XIXe, le phylloxéra rasa le vignoble : Cahors passa de 40 000 à 500 hectares. Le vin noir a frôlé la mort... avant de ressusciter.',
          highlight: 'Un pape, un insecte ravageur et un cépage émigré : le roman du vin noir',
          tip: 'Ressuscité comme un vampire : parfait pour Halloween, non ?',
        },
        {
          type: 'qcm',
          id: 'hw_q3',
          question: 'Quel pape, né à Cahors, raffolait du vin noir ?',
          choices: [
            { id: 'a', label: 'Jean-Paul II' },
            { id: 'b', label: 'Jean XXII' },
            { id: 'c', label: 'Urbain V' },
            { id: 'd', label: 'Clément VI' },
          ],
          correctId: 'b',
          explanation: 'Jacques Duèze, né à Cahors, devenu le pape Jean XXII en Avignon. Il fit planter du Malbec autour du palais des papes.',
        },
        {
          type: 'sort',
          id: 'hw_so2',
          instruction: 'VRAI ou FAUX — secrets du vin noir.',
          cards: [
            { id: 'u1', statement: 'Le Malbec Day est fêté le 17 avril.', isTrue: true, explanation: 'VRAI. Date de 1853 : le Côt part pour l\u2019Argentine.' },
            { id: 'u2', statement: 'Le phylloxéra a failli faire disparaître Cahors.', isTrue: true, explanation: 'VRAI. De 40 000 à 500 hectares au XIXe siècle.' },
            { id: 'u3', statement: 'L\u2019AOC Cahors autorise 100 % de Chardonnay.', isTrue: false, explanation: 'FAUX. Minimum 70 % de Malbec ; le Chardonnay n\u2019y a rien à faire.' },
            { id: 'u4', statement: 'Le Clos Triguedina a inventé le « vin noir » moderne.', isTrue: true, explanation: 'VRAI. La famille Baldès et sa cuvée Prince Probus.' },
          ],
        },
      ],
    },
  ],
};
