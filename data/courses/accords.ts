import type { Course } from '@/data/courseTypes';

// ============================================================
// Rovinna — Fondations : accords mets & vins
// Troisième niveau après « Les bases du vin » et la dégustation.
// 6 modules, 28 activités, aucun module « Test final ».
// ============================================================

export const ACCORDS_COURSE: Course = {
  id: 'accords',
  title: 'Accords mets & vins',
  color: '#1A0008',
  modules: [
    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 1 — Les quatre règles
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'accords_principes',
      title: "Les quatre règles d'or",
      emoji: '🧠',
      activities: [
        {
          type: 'slide',
          id: 'ac_s1',
          emoji: '🎯',
          title: 'Quatre réflexes qui marchent presque toujours',
          body: "Un bon accord n'est pas une recette magique : c'est un équilibre entre le plat et le vin.\n\n1. L'intensité. Un plat délicat appelle un vin délicat ; un plat riche et puissant supporte un vin riche et puissant. Un poisson fin avec un rouge très tannique, c'est le vin qui écrase le plat.\n\n2. L'acidité coupe le gras. Un blanc vif avec une friture ou une sauce au beurre allège la sensation. Inversement, le gras du plat adoucit l'acidité du vin.\n\n3. Le sucre appelle le sucre. Un vin doit toujours être un peu plus sucré que le dessert ; sinon, il paraît acide et maigre. C'est la règle la plus souvent oubliée.\n\n4. Les tanins aiment les protéines et le gras. Une viande rouge ou un fromage affine les tanins et réduit l'astringence. Avec un plat épicé ou très umami, au contraire, les tanins deviennent amers.\n\nLe sel adoucit l'amertume et fait ressortir le fruit. L'umami (champignon, soja, tomate, fromage affiné) augmente l'amertume et l'astringence. Garde ces deux effets en tête : ils expliquent la plupart des bons et des mauvais accords.",
          highlight: 'Intensité · acidité / gras · sucre / sucre · tanins / protéines.',
          tip: "En cas de doute, choisis un vin plus acide et plus léger que le plat : c'est plus facile à rattraper qu'un rouge trop puissant.",
        },
        {
          type: 'pair',
          id: 'ac_p1',
          instruction: 'Associe chaque élément du plat à son effet sur le vin.',
          pairs: [
            { id: 'a', left: '🧈 Le gras', right: 'Adoucit les tanins et l\'acidité' },
            { id: 'b', left: '🧂 Le sel', right: 'Réduit l\'amertume, booste le fruit' },
            { id: 'c', left: '🍰 Le sucre', right: 'Fait paraître le vin acide s\'il est moins sucré' },
            { id: 'd', left: '🌶️ Le piment', right: 'Amplifie l\'alcool et les tanins' },
            { id: 'e', left: '🍄 L\'umami', right: 'Augmente l\'amertume et l\'astringence' },
          ],
        },
        {
          type: 'qcm',
          id: 'ac_q1',
          question: 'Pourquoi un rouge tannique fonctionne-t-il avec une côte de bœuf ?',
          choices: [
            { id: 'a', label: 'Parce que la viande sucrée masque l\'alcool' },
            { id: 'b', label: 'Parce que le gras et les protéines adoucissent les tanins' },
            { id: 'c', label: 'Parce que le sel détruit les tanins' },
            { id: 'd', label: 'Parce que le rouge est toujours plus fort que le plat' },
          ],
          correctId: 'b',
          explanation: "Les tanins se lient aux protéines et au gras du plat, ce qui réduit leur astringence. La viande grasse agit comme un tampon : le vin paraît plus souple et le plat plus savoureux.",
        },
        {
          type: 'fill',
          id: 'ac_f1',
          instruction: 'Complète la règle.',
          sentence: "L'acidité ___ le gras.",
          options: ['coupe', 'crée', 'sucre', 'masque'],
          correctAnswer: 'coupe',
          explanation: "Un vin vif « nettoie » le gras en bouche : c'est pour cela qu'un blanc acide accompagne si bien les fritures, la choucroute ou une sauce au beurre. Sans cette acidité, le plat paraît lourd.",
        },
        {
          type: 'sort',
          id: 'ac_so1',
          instruction: 'VRAI ou FAUX sur les principes des accords ?',
          cards: [
            {
              id: 'a',
              statement: 'Un vin blanc ne va qu\'avec le poisson.',
              isTrue: false,
              explanation: 'FAUX. Un blanc peut accompagner une viande blanche, un fromage, des pâtes à la crème ou même certaines viandes rouges selon sa puissance. La couleur n\'est qu\'un indice, pas une règle.',
            },
            {
              id: 'b',
              statement: 'Un vin doit être plus sucré que le dessert.',
              isTrue: true,
              explanation: 'VRAI. Si le dessert est plus sucré que le vin, ce dernier paraît acide, amer et maigre. Un Sauternes avec une tarte aux pommes peu sucrée fonctionne ; avec un gâteau au chocolat très sucré, il faut un vin encore plus doux.',
            },
            {
              id: 'c',
              statement: 'Le sel adoucit un vin tannique.',
              isTrue: true,
              explanation: 'VRAI. Le sel réduit la perception de l\'amertume et de l\'astringence, et fait ressortir le fruit. C\'est pourquoi un fromage salé peut sauver un rouge un peu rustique.',
            },
            {
              id: 'd',
              statement: 'Un plat très épicé appelle un rouge très tannique.',
              isTrue: false,
              explanation: 'FAUX. Le piment amplifie la sensation d\'alcool et d\'amertume. Un rouge tannique et alcoolisé devient vite brûlant et agressif. Mieux vaut un blanc aromatique légèrement doux, un rosé ou un rouge léger et frais.',
            },
            {
              id: 'e',
              statement: 'L\'acidité du vin peut équilibrer un plat gras.',
              isTrue: true,
              explanation: 'VRAI. L\'acidité rafraîchit le palais et coupe la sensation de gras. C\'est le principe du Muscadet avec les huîtres ou du Chablis avec un beurre blanc.',
            },
          ],
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 2 — Les pièges
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'accords_pieges',
      title: 'Les pièges classiques',
      emoji: '⚠️',
      activities: [
        {
          type: 'slide',
          id: 'ac_s2',
          emoji: '🥗',
          title: 'Salade, asperge, artichaut, piment',
          body: "Certains aliments sont réputés difficiles. Ce n'est pas une fatalité : il suffit de connaître leur effet.\n\nLa vinaigrette. L'acidité du vinaigre écrase celle du vin, qui paraît plat. Évite les rouges tanniques avec une salade ; choisis un blanc vif, un rosé peu tannique, ou une vinaigrette plus douce.\n\nL'asperge. Ses composés soufrés et verts peuvent donner au vin un goût métallique ou végétal. Un Sauvignon, un Grüner Veltliner ou un Riesling sec fonctionnent bien ; grillée avec du gras, l'asperge supporte un rouge léger.\n\nL'artichaut. La cynarine modifie la perception du sucré : le vin peut paraître plus sucré ou métallique. Choisis un blanc sec, acide et non boisé (Sauvignon, Pinot Grigio, Grüner Veltliner, Champagne) et bois un peu d'eau entre les bouchées.\n\nLe piment. La capsaïcine augmente la sensation de chaleur et d'amertume. L'alcool et les tanins amplifient la brûlure. Préfère un Riesling légèrement doux, un Gewurztraminer, un rosé ou un rouge léger et frais.\n\nL'umami. Champignons, sauce soja, tomate concentrée, viande séchée, fromage affiné : l'umami rend le vin plus amer et moins fruité. Compense avec un peu d'acidité ou de sel dans le plat, et un vin fruité peu tannique.",
          highlight: 'Vinaigre = vin plat · Artichaut = vin perçu sucré · Piment = alcool brûlant.',
          tip: "Un verre d'eau entre deux bouchées suffit souvent à remettre le palais à zéro, surtout avec l'artichaut.",
        },
        {
          type: 'spot',
          id: 'ac_sp1',
          question: 'Quel vin choisir avec un curry thaï relevé ?',
          cards: [
            { id: 'a', emoji: '🍑', label: 'Riesling légèrement doux' },
            { id: 'b', emoji: '🍷', label: 'Barolo tannique' },
            { id: 'c', emoji: '🪵', label: 'Chardonnay très boisé' },
            { id: 'd', emoji: '🫐', label: 'Cabernet Sauvignon puissant' },
          ],
          correctId: 'a',
          explanation: "Le piment amplifie l'alcool, l'amertume et les tanins. Un Riesling légèrement doux, frais et aromatique calme la brûlure et soutient les épices. Un rouge tannique et alcoolisé rendrait le plat encore plus piquant.",
        },
        {
          type: 'qcm',
          id: 'ac_q2',
          question: 'Pourquoi éviter un rouge tannique avec une salade vinaigrette ?',
          choices: [
            { id: 'a', label: 'Parce que le vinaigre sucre le vin' },
            { id: 'b', label: 'Parce que l\'acidité du vinaigre rend le vin plat et les tanins agressifs' },
            { id: 'c', label: 'Parce que la salade annule l\'alcool' },
            { id: 'd', label: 'Parce que le vert de la salade tue les arômes' },
          ],
          correctId: 'b',
          explanation: "Le vinaigre est très acide : il sature le palais et le vin paraît mou, sans fruit. Les tanins, eux, ressortent et deviennent astringents. Un blanc vif ou un rosé léger est plus sûr.",
        },
        {
          type: 'pair',
          id: 'ac_p2',
          instruction: 'Associe chaque aliment difficile au style de vin le plus adapté.',
          pairs: [
            { id: 'a', left: '🥗 Vinaigrette', right: 'Blanc vif ou rosé peu tannique' },
            { id: 'b', left: '🌱 Asperge', right: 'Sauvignon ou Grüner Veltliner' },
            { id: 'c', left: '🌿 Artichaut', right: 'Blanc sec acide non boisé' },
            { id: 'd', left: '🌶️ Piment', right: 'Blanc aromatique légèrement doux' },
            { id: 'e', left: '🍫 Chocolat noir', right: 'Rouge tannique ou vin doux' },
          ],
        },
        {
          type: 'sort',
          id: 'ac_so2',
          instruction: 'VRAI ou FAUX sur les accords difficiles ?',
          cards: [
            {
              id: 'a',
              statement: 'Le piment adoucit un rouge très alcoolisé.',
              isTrue: false,
              explanation: 'FAUX. La capsaïcine augmente la sensation de chaleur, et l\'alcool l\'amplifie encore. Un rouge à 14-15 % avec un plat très pimenté peut devenir brûlant.',
            },
            {
              id: 'b',
              statement: 'L\'artichaut peut faire paraître le vin sucré.',
              isTrue: true,
              explanation: 'VRAI. La cynarine de l\'artichaut modifie la perception du sucré : le vin peut sembler plus doux, parfois métallique. Un blanc très sec et acide limite l\'effet.',
            },
            {
              id: 'c',
              statement: 'Le vinaigre peut faire paraître le vin plat.',
              isTrue: true,
              explanation: 'VRAI. Trop d\'acidité dans le plat écrase l\'acidité du vin, qui perd sa vivacité et son fruit. C\'est le piège classique de la salade.',
            },
            {
              id: 'd',
              statement: 'Le chocolat au lait s\'accorde facilement avec un rouge sec tannique.',
              isTrue: false,
              explanation: 'FAUX. Le chocolat au lait est sucré et gras : il écrase un rouge sec. Mieux vaut un vin doux (Banyuls, Maury, Porto) ou un rouge très mûr et généreux, encore faut-il qu\'il soit plus sucré que le chocolat.',
            },
            {
              id: 'e',
              statement: 'La sauce soja (umami) peut rendre un vin plus amer.',
              isTrue: true,
              explanation: 'VRAI. L\'umami augmente la perception de l\'amertume et de l\'astringence et réduit le fruit. Avec des sushis, un blanc vif ou un Champagne est plus sûr qu\'un rouge tannique.',
            },
          ],
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 3 — Les fromages
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'accords_fromages',
      title: 'Fromages : le casse-tête',
      emoji: '🧀',
      activities: [
        {
          type: 'slide',
          id: 'ac_s3',
          emoji: '🥖',
          title: 'Oublie la règle « fromage = rouge »',
          body: "Le fromage est souvent cité comme l'accord parfait du rouge. En réalité, beaucoup de rouges tanniques et le fromage se disputent le palais.\n\nLe sel et le gras du fromage adoucissent les tanins, ce qui aide. Mais un fromage affiné, puissant et salé peut aussi écraser un vin délicat. Et un fromage frais, acide et lactique supporte mal un rouge tannique.\n\nQuelques accords solides :\n— Chèvre frais ou affiné : Sancerre ou Sauvignon de Loire. L'acidité du vin répond à celle du fromage.\n— Comté affiné : Chardonnay ample ou vin jaune. Les notes de noix et de beurre se répondent.\n— Munster, Époisses : Gewurztraminer ou Riesling légèrement doux. Le sucre et les épices calment la puissance du fromage.\n— Roquefort et bleus : Sauternes, Porto ou Banyuls. Le sucre équilibre le sel et l'amertume.\n— Fromage frais : Muscadet ou blanc léger, jamais un rouge tannique.\n\nUn plateau se sert du plus frais au plus affiné, puis aux bleus. Côté vin, un blanc sec polyvalent ou un vin doux fait souvent mieux l'affaire qu'un grand rouge.",
          highlight: 'Chèvre = Sancerre · Comté = Chardonnay · Munster = Gewurztraminer · Roquefort = Sauternes.',
          tip: "Si tu tiens au rouge sur un plateau, choisis un rouge souple et fruité (Pinot Noir, Gamay) plutôt qu'un Cabernet ou un Syrah tannique.",
        },
        {
          type: 'pair',
          id: 'ac_p3',
          instruction: 'Associe chaque fromage au vin qui le met en valeur.',
          pairs: [
            { id: 'a', left: '🐐 Chèvre', right: 'Sancerre' },
            { id: 'b', left: '🧀 Comté affiné', right: 'Chardonnay ou vin jaune' },
            { id: 'c', left: '🧀 Munster', right: 'Gewurztraminer' },
            { id: 'd', left: '🫐 Roquefort', right: 'Sauternes ou Porto' },
            { id: 'e', left: '🥛 Fromage frais', right: 'Muscadet' },
          ],
        },
        {
          type: 'qcm',
          id: 'ac_q3',
          question: 'Quel accord classique fonctionne avec un Roquefort ?',
          choices: [
            { id: 'a', label: 'Un Muscadet très sec' },
            { id: 'b', label: 'Un Sauternes ou un Porto' },
            { id: 'c', label: 'Un Beaujolais Nouveau' },
            { id: 'd', label: 'Un Champagne brut nature' },
          ],
          correctId: 'b',
          explanation: "Le sel et l'amertume du bleu demandent du sucre et de la puissance. Un Sauternes, un Porto ou un Banyuls équilibre le fromage. Un vin sec et léger paraîtrait maigre et acide à côté.",
        },
        {
          type: 'sort',
          id: 'ac_so3',
          instruction: 'VRAI ou FAUX sur les fromages et le vin ?',
          cards: [
            {
              id: 'a',
              statement: 'Tous les rouges vont avec tous les fromages.',
              isTrue: false,
              explanation: 'FAUX. Un rouge tannique avec un fromage frais ou un bleu très salé peut donner une sensation métallique et agressive. Le type de fromage compte autant que la couleur du vin.',
            },
            {
              id: 'b',
              statement: 'Le sel du fromage adoucit les tanins.',
              isTrue: true,
              explanation: 'VRAI. Le sel réduit l\'astringence et l\'amertume perçues. C\'est pourquoi un fromage salé peut rendre un rouge un peu rustique plus agréable.',
            },
            {
              id: 'c',
              statement: 'Un vin doux avec un fromage persillé est un classique.',
              isTrue: true,
              explanation: 'VRAI. Roquefort et Sauternes, Stilton et Porto, Gorgonzola et vin doux : le sucre équilibre le sel et l\'amertume du bleu. C\'est l\'un des accords les plus solides de la gastronomie.',
            },
            {
              id: 'd',
              statement: 'Un fromage frais supporte un rouge très tannique.',
              isTrue: false,
              explanation: 'FAUX. Le fromage frais est doux, acide et peu gras : il ne tamponne pas les tanins. Un blanc vif ou un rosé léger est bien plus adapté.',
            },
          ],
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 4 — Les cuisines du monde
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'accords_cuisines',
      title: 'Cuisines du monde',
      emoji: '🌍',
      activities: [
        {
          type: 'slide',
          id: 'ac_s4',
          emoji: '🗺️',
          title: 'Le réflexe régional',
          body: "« Ce qui pousse ensemble se marie souvent. » Ce n'est pas une loi, mais un excellent point de départ : les cuisines locales se sont construites avec les vins du coin.\n\nEn France : Muscadet ou Chablis avec les huîtres, Sancerre avec le chèvre, Bordeaux avec l'agneau ou l'entrecôte, Bourgogne avec le bœuf bourguignon ou la volaille, Riesling d'Alsace avec la choucroute, rosé de Provence avec la salade niçoise et les grillades, Rhône avec la daube ou le gigot.\n\nEn Italie : Chianti avec les pâtes à la tomate, Barolo avec la truffe et les viandes braisées, Soave avec le poisson, Prosecco à l'apéritif.\n\nEn Espagne : Rioja avec l'agneau, Albariño avec les fruits de mer, Fino avec les tapas, les olives et le jambon.\n\nAu Portugal : Vinho Verde avec le poisson, Port avec le bleu et le chocolat, Douro avec les viandes.\n\nEn Allemagne : Riesling avec le porc, la choucroute ou un curry doux.\n\nAilleurs : Malbec argentin avec le bœuf grillé, Shiraz australien avec le barbecue, Sauvignon néo-zélandais avec les fruits de mer, Chardonnay californien avec la volaille au beurre. Avec des sushis, préfère un Riesling, un Champagne ou un Muscadet : la sauce soja umami et le wasabi supportent mal un rouge tannique.",
          highlight: 'Ce qui pousse ensemble se marie souvent — mais l\'intensité prime toujours.',
          tip: "Le réflexe régional donne une direction, pas une obligation. Si le plat est très épicé ou très sucré, adapte le vin au plat, pas à la carte.",
        },
        {
          type: 'pair',
          id: 'ac_p4',
          instruction: 'Associe chaque plat à son vin régional le plus classique.',
          pairs: [
            { id: 'a', left: '🦪 Huîtres', right: 'Muscadet ou Chablis' },
            { id: 'b', left: '🥬 Choucroute', right: 'Riesling d\'Alsace' },
            { id: 'c', left: '🍖 Agneau', right: 'Bordeaux ou Rioja' },
            { id: 'd', left: '🍝 Pâtes à la tomate', right: 'Chianti' },
            { id: 'e', left: '🍣 Sushis', right: 'Riesling ou Champagne' },
          ],
        },
        {
          type: 'qcm',
          id: 'ac_q4',
          question: 'Quel vin alsacien accompagne classiquement une choucroute ?',
          choices: [
            { id: 'a', label: 'Un Riesling' },
            { id: 'b', label: 'Un Gewurztraminer très doux' },
            { id: 'c', label: 'Un Pinot Noir tannique' },
            { id: 'd', label: 'Un Muscat liquoreux' },
          ],
          correctId: 'a',
          explanation: "Le Riesling sec, vif et ciselé équilibre le gras du porc et l'acidité de la choucroute. Un Gewurztraminer doux serait trop lourd, et un rouge tannique se heurterait au chou.",
        },
        {
          type: 'fill',
          id: 'ac_f2',
          instruction: 'Complète le principe.',
          sentence: "Le réflexe régional consiste à marier un plat avec un vin de ___.",
          options: ['la même région', 'la même couleur', 'la même année', 'la même contenance'],
          correctAnswer: 'la même région',
          explanation: "Les cuisines et les vignobles se sont développés ensemble : le gras du porc alsacien appelle l'acidité du Riesling, la tomate italienne appelle l'acidité du Chianti. C'est un point de départ fiable, à ajuster selon l'assaisonnement.",
        },
        {
          type: 'spot',
          id: 'ac_sp2',
          question: 'Quel vin accompagne classiquement des huîtres ?',
          cards: [
            { id: 'a', emoji: '🌊', label: 'Muscadet' },
            { id: 'b', emoji: '🍯', label: 'Sauternes' },
            { id: 'c', emoji: '🍷', label: 'Barolo' },
            { id: 'd', emoji: '🍇', label: 'Porto' },
          ],
          correctId: 'a',
          explanation: "Le Muscadet, sec, vif et légèrement salin, est l'accord classique des huîtres. Un Chablis ou un Champagne brut fonctionnent aussi. Les vins doux et les rouges tanniques sont trop puissants pour l'iode et la texture de l'huître.",
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 5 — L'ordre du repas
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'accords_ordre',
      title: "L'ordre du repas",
      emoji: '🍽️',
      activities: [
        {
          type: 'slide',
          id: 'ac_s5',
          emoji: '📈',
          title: 'Servir du plus léger au plus puissant',
          body: "L'ordre de service répond à une logique simple : ne pas saturer le palais avant la suite.\n\nOn va généralement du sec au sucré, du léger au puissant, du jeune au vieux, du blanc au rouge. Un Champagne ou un blanc vif à l'apéritif, un blanc plus ample ou un rouge léger en entrée, un rouge structuré sur le plat, puis un vin doux au dessert.\n\nQuelques exceptions utiles : un Champagne peut accompagner tout un repas s'il est assez vineux ; un rosé peut traverser l'été ; un seul bon vin bien choisi vaut mieux que trois bouteilles mal accordées.\n\nAvec le fromage, place souvent un blanc ou un vin doux plutôt qu'un rouge puissant. Pour le dessert, le vin doit être plus sucré que le gâteau. Avec un dessert au chocolat noir, un Banyuls, un Maury ou un Porto ruby sont plus sûrs qu'un rouge sec.\n\nEnfin, l'eau et le pain ne sont pas des détails : ils nettoient le palais entre deux vins et permettent de garder de la fraîcheur.",
          highlight: 'Sec → sucré · léger → puissant · blanc → rouge · jeune → vieux.',
          tip: "Sers le vin le plus puissant en dernier : après un rouge très tannique, un blanc délicat paraîtrait fade.",
        },
        {
          type: 'qcm',
          id: 'ac_q5',
          question: 'Quel ordre de service est le plus cohérent ?',
          choices: [
            { id: 'a', label: 'Liquoreux → rouge puissant → blanc sec → Champagne' },
            { id: 'b', label: 'Champagne → blanc sec → rouge léger → rouge puissant → liquoreux' },
            { id: 'c', label: 'Rouge puissant → Champagne → blanc sec → rosé' },
            { id: 'd', label: 'Porto → Sauternes → Chablis → Beaujolais' },
          ],
          correctId: 'b',
          explanation: "On commence par le plus vif et le plus léger, on monte en puissance, et on termine par le plus sucré. L'inverse sature le palais et gâche les vins suivants.",
        },
        {
          type: 'sort',
          id: 'ac_so4',
          instruction: 'VRAI ou FAUX sur l\'ordre du repas ?',
          cards: [
            {
              id: 'a',
              statement: 'On sert le liquoreux avant le rouge.',
              isTrue: false,
              explanation: 'FAUX. Le liquoreux est servi au dessert, après les vins secs et les rouges. Servi trop tôt, son sucre sature le palais et écrase tout ce qui suit.',
            },
            {
              id: 'b',
              statement: 'Un Champagne peut accompagner tout un repas.',
              isTrue: true,
              explanation: 'VRAI. Un Champagne brut assez vineux (blanc de noirs, par exemple) a l\'acidité et la tension nécessaires pour traverser un repas. C\'est un choix polyvalent, pas seulement un apéritif.',
            },
            {
              id: 'c',
              statement: 'Le dessert doit être moins sucré que le vin.',
              isTrue: true,
              explanation: 'VRAI. Si le dessert est plus sucré, le vin paraît acide et maigre. Un dessert peu sucré avec un Sauternes, ou un gâteau très sucré avec un vin encore plus doux.',
            },
            {
              id: 'd',
              statement: 'On sert un rouge puissant avant un blanc délicat.',
              isTrue: false,
              explanation: 'FAUX. Un rouge puissant et tannique marque le palais et écrase un blanc délicat servi ensuite. On garde les vins légers pour le début.',
            },
            {
              id: 'e',
              statement: 'L\'eau et le pain aident à nettoyer le palais.',
              isTrue: true,
              explanation: 'VRAI. Un peu d\'eau ou de pain entre deux vins permet de retrouver une bouche neutre, surtout après un rouge tannique ou un plat épicé.',
            },
          ],
        },
        {
          type: 'spot',
          id: 'ac_sp3',
          question: 'Quel vin pour finir sur un dessert au chocolat noir ?',
          cards: [
            { id: 'a', emoji: '🍫', label: 'Banyuls ou Porto ruby' },
            { id: 'b', emoji: '🌊', label: 'Muscadet' },
            { id: 'c', emoji: '🥂', label: 'Champagne brut' },
            { id: 'd', emoji: '🌱', label: 'Sancerre' },
          ],
          correctId: 'a',
          explanation: "Le chocolat noir est à la fois sucré, gras et amer : il demande un vin doux et puissant. Banyuls, Maury ou Porto ruby fonctionnent. Un vin sec et vif paraîtrait acide et maigre à côté.",
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 6 — En pratique
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'accords_en_pratique',
      title: 'En pratique',
      emoji: '🍾',
      activities: [
        {
          type: 'slide',
          id: 'ac_s6',
          emoji: '📝',
          title: 'Construis un menu de trois vins',
          body: "Prenons un menu simple : huîtres, poulet rôti aux champignons, tarte aux pommes peu sucrée.\n\n— Huîtres : un Muscadet sur lie ou un Chablis. Acidité, salinité, rien de plus.\n— Poulet rôti aux champignons : un Bourgogne Pinot Noir ou un cru du Beaujolais. Le champignon apporte de l'umami ; un rouge souple et fruité évite l'amertume.\n— Tarte aux pommes : un Coteaux du Layon ou un Sauternes. Le vin doit être plus sucré que la tarte, sinon il paraît acide.\n\nTrois bouteilles pour t'entraîner :\n— Sancerre blanc (15-22 €) : Sauvignon vif, parfait avec le chèvre, les asperges ou une salade bien assaisonnée.\n— Cru du Beaujolais, Fleurie ou Morgon (15-25 €) : fruit, tanins souples, idéal avec la charcuterie et la volaille.\n— Banyuls ou Porto ruby (15-30 €) : vin doux, à essayer sur le chocolat noir et le Roquefort.\n\nLa méthode : identifie le poids du plat, sa saveur dominante (gras, acide, salé, sucré, épicé, umami), puis choisis un vin qui compense sans écraser. Un seul bon vin bien choisi vaut mieux que trois bouteilles mal accordées.",
          highlight: 'Poids du plat → saveur dominante → vin qui compense.',
          tip: "En cas de doute, commence par un blanc vif et termine par un vin doux : c'est l'ordre le plus difficile à rater.",
        },
        {
          type: 'qcm',
          id: 'ac_q6',
          question: 'Avec une tarte aux pommes peu sucrée, quel vin choisis-tu ?',
          choices: [
            { id: 'a', label: 'Un Muscadet très sec' },
            { id: 'b', label: 'Un Coteaux du Layon ou un Sauternes' },
            { id: 'c', label: 'Un Cabernet Sauvignon tannique' },
            { id: 'd', label: 'Un Champagne brut nature' },
          ],
          correctId: 'b',
          explanation: "Le vin doit être plus sucré que le dessert. Un Coteaux du Layon (Chenin botrytisé) ou un Sauternes apporte le sucre et l'acidité nécessaires. Un vin sec paraîtrait acide et maigre avec la pomme.",
        },
        {
          type: 'fill',
          id: 'ac_f3',
          instruction: 'Complète la règle du dessert.',
          sentence: 'Le vin doit être plus ___ que le dessert.',
          options: ['sucré', 'acide', 'tannique', 'froid'],
          correctAnswer: 'sucré',
          explanation: "C'est la règle d'or du dessert : si le gâteau est plus sucré que le vin, le vin paraît acide, amer et sans fruit. Un vin doux équilibré par l'acidité fonctionne mieux.",
        },
        {
          type: 'pair',
          id: 'ac_p5',
          instruction: 'Associe chaque étape du menu à son vin.',
          pairs: [
            { id: 'a', left: '🥂 Apéritif', right: 'Champagne brut' },
            { id: 'b', left: '🦪 Huîtres', right: 'Muscadet' },
            { id: 'c', left: '🍗 Poulet rôti', right: 'Pinot Noir ou Gamay' },
            { id: 'd', left: '🥧 Tarte aux pommes', right: 'Coteaux du Layon' },
            { id: 'e', left: '🫐 Roquefort', right: 'Porto' },
          ],
        },
        {
          type: 'spot',
          id: 'ac_sp4',
          question: 'Quel trio tient la route pour un repas simple ?',
          cards: [
            { id: 'a', emoji: '🥂', label: 'Champagne → Pinot Noir → Sauternes' },
            { id: 'b', emoji: '🍷', label: 'Barolo → Muscadet → Champagne' },
            { id: 'c', emoji: '🍇', label: 'Porto → Sancerre → Beaujolais' },
            { id: 'd', emoji: '🍯', label: 'Sauternes → Cabernet → Muscadet' },
          ],
          correctId: 'a',
          explanation: "Champagne à l'apéritif, Pinot Noir sur la volaille, Sauternes au dessert : l'ordre va du plus vif au plus doux, sans saturer le palais. Les autres trios commencent trop puissant ou trop sucré.",
        },
      ],
    },
  ],
};
