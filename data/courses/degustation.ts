import type { Course } from '@/data/courseTypes';

// ============================================================
// Rovinna — Fondations : l'art de la dégustation
// Deuxième niveau après « Les bases du vin ».
// 6 modules, 27 activités, aucun module « Test final ».
// ============================================================

export const DEGUSTATION_COURSE: Course = {
  id: 'degustation',
  title: "L'art de la dégustation",
  color: '#8B0030',
  modules: [
    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 1 — L'œil
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'degustation_oeil',
      title: "L'œil : lire la robe",
      emoji: '👁️',
      activities: [
        {
          type: 'slide',
          id: 'dg_s1',
          emoji: '🍷',
          title: 'La robe : ce que la couleur raconte',
          body: "La couleur d'un vin vient des pigments contenus dans la peau du raisin. Le jus, lui, est presque incolore : c'est pour cela qu'on peut faire du blanc avec des raisins noirs, à condition de presser vite et de ne pas laisser macérer.\n\nSur un rouge, la robe évolue avec l'âge : pourpre ou violette quand il est jeune, rubis ensuite, puis grenat, tuilée et enfin acajou. Sur un blanc, elle part du jaune pâle et se dore avec le temps jusqu'à l'ambre. Une couleur très brune sur un blanc jeune peut trahir une oxydation.\n\nL'intensité renseigne aussi : un vin extrait, macéré longtemps, peut être plus coloré qu'un vin de macération courte. Mais la couleur ne dit pas tout : un rouge clair peut être grand, un rouge opaque peut être lourd.",
          highlight: 'Rouge : pourpre → rubis → grenat → tuilé. Blanc : pâle → doré → ambré.',
          tip: "Sers toujours dans un verre propre et sec : un résidu de savon tue la mousse et fausse le nez.",
        },
        {
          type: 'spot',
          id: 'dg_sp1',
          question: 'Quelle teinte trahit un vin rouge encore jeune ?',
          cards: [
            { id: 'a', emoji: '🟣', label: 'Pourpre / violet' },
            { id: 'b', emoji: '🟤', label: 'Tuilé' },
            { id: 'c', emoji: '🟠', label: 'Acajou' },
            { id: 'd', emoji: '🟡', label: 'Ambré' },
          ],
          correctId: 'a',
          explanation: "Un rouge jeune tire vers le pourpre ou le violet. En vieillissant, les anthocyanes se polymérisent et la robe glisse vers le rubis, le grenat, puis le tuilé. La teinte n'est pas une note de qualité : elle raconte surtout l'âge et l'évolution.",
        },
        {
          type: 'qcm',
          id: 'dg_q1',
          question: 'Que révèlent surtout les « larmes » qui coulent sur la paroi du verre ?',
          choices: [
            { id: 'a', label: 'La qualité du vin' },
            { id: 'b', label: 'Sa teneur en alcool et en glycérol' },
            { id: 'c', label: 'Son âge exact' },
            { id: 'd', label: 'Sa sucrosité' },
          ],
          correctId: 'b',
          explanation: "Les larmes (ou jambes) se forment parce que l'alcool s'évapore plus vite que l'eau : plus le vin est alcoolisé et riche en glycérol, plus elles sont visibles. Elles ne mesurent ni la qualité ni la douceur. Un vin à 14 % peut avoir de belles larmes et être parfaitement sec.",
        },
        {
          type: 'fill',
          id: 'dg_f1',
          instruction: 'Complète avec le bon terme.',
          sentence: 'Un « blanc de noirs » est un vin blanc élaboré avec des raisins ___.',
          options: ['blancs', 'noirs', 'rosés', 'séchés'],
          correctAnswer: 'noirs',
          explanation: "Le jus de la plupart des raisins noirs est incolore. Si on presse rapidement et qu'on limite la macération, la couleur ne passe pas dans le jus : on obtient un blanc de noirs, comme certains Champagnes à base de Pinot Noir ou de Meunier.",
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 2 — Le nez
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'degustation_nez',
      title: 'Le nez : le vocabulaire des arômes',
      emoji: '👃',
      activities: [
        {
          type: 'slide',
          id: 'dg_s2',
          emoji: '🌹',
          title: 'Deux portes pour un même parfum',
          body: "On sent d'abord par le nez, avant de goûter : c'est la voie orthonasale. Puis, une fois le vin en bouche, les molécules aromatiques remontent par le fond de la gorge vers la cavité nasale : c'est la rétro-olfaction. Une grande partie de ce qu'on appelle « le goût » se joue donc par le nez.\n\nLes arômes se classent en trois familles. Les arômes primaires viennent du raisin et du terroir (fruit, fleur, poivron). Les arômes secondaires naissent de la fermentation (levure, brioche, beurre, banane). Les arômes tertiaires apparaissent avec l'élevage et le vieillissement (cuir, truffe, sous-bois, miel, noix, café).\n\nPour sentir, fais des inspirations courtes, bouche légèrement entrouverte, sans noyer le verre. Note d'abord l'intensité, puis la famille dominante, puis la complexité. Un nez fermé peut s'ouvrir après quelques minutes ; un nez sale ne s'améliore pas.",
          highlight: 'Primaire = raisin · Secondaire = fermentation · Tertiaire = élevage et âge.',
          tip: "Ne confonds pas « odeur de bouchon » et « goût de bouchon » : le liège sent naturellement le bois. Le défaut TCA sent le carton mouillé.",
        },
        {
          type: 'pair',
          id: 'dg_p1',
          instruction: 'Associe chaque famille d\'arômes à un exemple.',
          pairs: [
            { id: 'a', left: '🍒 Fruité', right: 'Cassis, cerise' },
            { id: 'b', left: '🌸 Floral', right: 'Rose, violette' },
            { id: 'c', left: '🌿 Végétal', right: 'Poivron, buis' },
            { id: 'd', left: '🌶️ Épicé', right: 'Poivre, girofle' },
            { id: 'e', left: '☕ Torréfié', right: 'Café, cacao' },
          ],
        },
        {
          type: 'qcm',
          id: 'dg_q2',
          question: 'La rétro-olfaction, c\'est...',
          choices: [
            { id: 'a', label: 'Sentir le vin avant de le goûter' },
            { id: 'b', label: 'Sentir les arômes qui remontent de la bouche vers le nez après la dégustation' },
            { id: 'c', label: 'Sentir le bouchon' },
            { id: 'd', label: 'Respirer le verre vide' },
          ],
          correctId: 'b',
          explanation: "La rétro-olfaction se produit quand les molécules aromatiques du vin, réchauffées en bouche, remontent par l'arrière de la gorge vers le nez. C'est pour cela qu'un vin peut sembler différent une fois avalé : la voie rétronasale révèle des arômes que le nez seul ne percevait pas.",
        },
        {
          type: 'spot',
          id: 'dg_sp2',
          question: 'Quel arôme est typiquement tertiaire, apparu avec le vieillissement ?',
          cards: [
            { id: 'a', emoji: '🍌', label: 'Banane' },
            { id: 'b', emoji: '🫐', label: 'Cassis' },
            { id: 'c', emoji: '🍄', label: 'Cuir et truffe' },
            { id: 'd', emoji: '🍋', label: 'Citron vert' },
          ],
          correctId: 'c',
          explanation: "La banane est un arôme secondaire (fermentation), le cassis et le citron sont primaires (raisin). Le cuir, la truffe, le sous-bois ou la noix sont tertiaires : ils se forment pendant l'élevage et le vieillissement.",
        },
        {
          type: 'sort',
          id: 'dg_so1',
          instruction: 'VRAI ou FAUX sur le nez du vin ?',
          cards: [
            {
              id: 'a',
              statement: 'Un rhume peut diminuer fortement les arômes perçus.',
              isTrue: true,
              explanation: 'VRAI. Le nez est le principal accès aux arômes : une muqueuse bouchée coupe une grande partie de la perception. C\'est aussi pour cela qu\'un vin semble fade quand on est enrhumé.',
            },
            {
              id: 'b',
              statement: 'Un vin qui sent le liège est forcément bouchonné.',
              isTrue: false,
              explanation: 'FAUX. Le liège sent naturellement le bois. Le défaut appelé « goût de bouchon » vient du TCA et sent le carton mouillé ou la cave humide, pas le simple liège.',
            },
            {
              id: 'c',
              statement: 'La température du vin modifie les arômes perçus.',
              isTrue: true,
              explanation: 'VRAI. Les molécules aromatiques sont plus volatiles à température élevée. Un vin trop froid paraît fermé ; trop chaud, l\'alcool prend le dessus et masque la finesse.',
            },
            {
              id: 'd',
              statement: 'Sentir le bouchon suffit à juger la qualité du vin.',
              isTrue: false,
              explanation: 'FAUX. Le bouchon peut seulement donner une alerte (TCA, moisissure). La qualité se juge dans le verre, sur la robe, le nez, la bouche et la finale.',
            },
            {
              id: 'e',
              statement: 'L\'alcool transporté par l\'air aide les arômes à atteindre le nez.',
              isTrue: true,
              explanation: 'VRAI. L\'éthanol est un solvant : il transporte les molécules aromatiques vers le nez. C\'est aussi pourquoi un vin très alcoolisé peut masquer des arômes délicats.',
            },
          ],
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 3 — La bouche
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'degustation_bouche',
      title: 'La bouche : structure et équilibre',
      emoji: '👄',
      activities: [
        {
          type: 'slide',
          id: 'dg_s3',
          emoji: '⚖️',
          title: 'Acidité, sucre, alcool, tanins',
          body: "Quatre sensations structurent un vin.\n\nL'acidité fait saliver et donne une impression de fraîcheur. Elle vient surtout des acides tartrique, malique et lactique. Un vin plat manque d'acidité ; un vin trop acide paraît vert.\n\nLe sucre laisse une impression ronde et douce. La réglementation européenne parle de « sec » jusqu'à 4 g/L, de « demi-sec » jusqu'à 12 g/L, de « moelleux » jusqu'à 45 g/L et de « doux » au-delà (les seuils sont relevés quand l'acidité est élevée). Mais la perception dépend aussi de l'acidité : un vin à 8 g/L très acide peut sembler sec.\n\nL'alcool réchauffe et donne du corps. Il est souvent entre 12 et 15 % vol. Trop d'alcool déséquilibre ; pas assez donne un vin maigre.\n\nLes tanins, présents dans les rouges, viennent des peaux, des pépins, des rafles et parfois du bois. Ils se lient aux protéines de la salive et provoquent cette sensation d'assèchement. Jeunes, ils sont rugueux ; avec le temps, ils s'assouplissent.\n\nLe corps est la somme de tout cela : alcool, extrait sec, glycérol, tanins. Un vin peut être léger et intense, ou lourd et fade.",
          highlight: 'Acidité = salive · Tanins = assèchement · Alcool = chaleur · Sucre = rondeur.',
          tip: "Un rouge jeune et tannique s'adoucit avec un plat gras ou protéiné : la viande et le fromage tamponnent l'astringence.",
        },
        {
          type: 'pair',
          id: 'dg_p2',
          instruction: 'Associe chaque sensation à sa cause principale.',
          pairs: [
            { id: 'a', left: '💧 Ça fait saliver', right: 'Acidité' },
            { id: 'b', left: '🍵 Ça assèche la bouche', right: 'Tanins' },
            { id: 'c', left: '🔥 Ça chauffe la gorge', right: 'Alcool' },
            { id: 'd', left: '🍯 Ça enveloppe et arrondit', right: 'Sucrosité' },
            { id: 'e', left: '🫧 Ça pique et fait des bulles', right: 'Effervescence' },
          ],
        },
        {
          type: 'qcm',
          id: 'dg_q3',
          question: 'Un rouge jeune très tannique produit surtout...',
          choices: [
            { id: 'a', label: 'Une sensation de lourdeur sucrée' },
            { id: 'b', label: 'Une sensation d\'assèchement et d\'astringence' },
            { id: 'c', label: 'Une absence totale d\'arômes' },
            { id: 'd', label: 'Une sensation de froid' },
          ],
          correctId: 'b',
          explanation: "Les tanins précipitent les protéines de la salive, d'où l'impression de bouche sèche. Avec un plat gras (entrecôte, fromage), cette astringence diminue : le gras et les protéines jouent le rôle de tampon.",
        },
        {
          type: 'fill',
          id: 'dg_f2',
          instruction: 'Complète la définition.',
          sentence: 'Une caudalie correspond à ___ seconde de persistance aromatique.',
          options: ['une', 'cinq', 'dix', 'trente'],
          correctAnswer: 'une',
          explanation: "Le mot vient du latin cauda, « queue ». Une caudalie = une seconde de finale. La mesure reste empirique, mais elle aide à comparer : une finale de 3 secondes n'a rien à voir avec une finale de 15 secondes.",
        },
        {
          type: 'sort',
          id: 'dg_so2',
          instruction: 'VRAI ou FAUX sur les sensations en bouche ?',
          cards: [
            {
              id: 'a',
              statement: 'Les tanins viennent uniquement du bois neuf.',
              isTrue: false,
              explanation: 'FAUX. Les tanins viennent d\'abord des peaux, des pépins et des rafles du raisin. Le bois peut en ajouter, mais il n\'est pas la source principale.',
            },
            {
              id: 'b',
              statement: 'Un vin sec peut donner une impression de sucré.',
              isTrue: true,
              explanation: 'VRAI. Le fruit mûr, l\'alcool et le glycérol peuvent donner une sensation ronde sans sucre résiduel. C\'est pour cela qu\'un vin peut être « sec » à l\'analyse et paraître doux en bouche.',
            },
            {
              id: 'c',
              statement: 'L\'acidité donne de la fraîcheur et fait saliver.',
              isTrue: true,
              explanation: 'VRAI. C\'est le rôle de l\'acidité : elle rafraîchit, allonge la bouche et équilibre le sucre et l\'alcool.',
            },
            {
              id: 'd',
              statement: 'Plus un vin est alcoolisé, plus il est forcément grand.',
              isTrue: false,
              explanation: 'FAUX. L\'alcool donne du corps, mais un vin trop alcoolisé peut paraître lourd et brûlant. L\'équilibre compte plus que le degré.',
            },
            {
              id: 'e',
              statement: 'La finale se mesure après avoir avalé ou recraché.',
              isTrue: true,
              explanation: 'VRAI. On chronomètre la durée pendant laquelle les arômes persistent après la déglutition ou le rejet. C\'est la « persistance aromatique » exprimée en caudalies.',
            },
          ],
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 4 — La méthode
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'degustation_methode',
      title: 'La méthode en cinq temps',
      emoji: '📋',
      activities: [
        {
          type: 'slide',
          id: 'dg_s4',
          emoji: '🧭',
          title: 'Regarder, sentir, goûter, analyser, conclure',
          body: "Une dégustation sérieuse tient en cinq gestes.\n\n1. Regarder : fond du verre sur fond blanc, note la limpidité, l'intensité et la teinte.\n2. Sentir : d'abord sans agiter, puis en faisant tourner le vin pour l'aérer. Deux ou trois inspirations courtes suffisent.\n3. Goûter : une petite gorgée, garde-la quelques secondes, fais entrer un peu d'air, promène-la sur toute la langue.\n4. Analyser : acidité, tanins, alcool, corps, arômes, texture, finale.\n5. Conclure : équilibre, complexité, plaisir, potentiel de garde.\n\nLe matériel compte : un verre tulipe ou un verre ISO, propre et sec, laisse passer les arômes. Une flûte étroite concentre les bulles mais enferme le nez. Évite le parfum, le café et l'ail juste avant ; garde de l'eau et du pain pour nettoyer le palais.",
          highlight: 'Regarder → sentir → goûter → analyser → conclure.',
          tip: "Recracher n'est pas impoli en dégustation : c'est même la seule façon de goûter dix vins sans perdre le palais.",
        },
        {
          type: 'qcm',
          id: 'dg_q4',
          question: 'Juste après avoir pris une gorgée, que fais-tu ?',
          choices: [
            { id: 'a', label: 'J\'avale immédiatement' },
            { id: 'b', label: 'Je garde le vin en bouche, je l\'aère et j\'analyse' },
            { id: 'c', label: 'J\'ajoute de l\'eau dans le verre' },
            { id: 'd', label: 'Je sens le bouchon' },
          ],
          correctId: 'b',
          explanation: "Garder le vin quelques secondes en bouche permet de réchauffer les arômes, de les faire remonter par rétro-olfaction et d'évaluer acidité, tanins, alcool et finale. Avaler tout de suite ne laisse pas le temps à l'analyse.",
        },
        {
          type: 'spot',
          id: 'dg_sp3',
          question: 'Quel verre est le plus adapté à une dégustation ?',
          cards: [
            { id: 'a', emoji: '🥂', label: 'Flûte étroite' },
            { id: 'b', emoji: '🍷', label: 'Verre tulipe / ISO' },
            { id: 'c', emoji: '☕', label: 'Mug' },
            { id: 'd', emoji: '🥃', label: 'Verre à shot' },
          ],
          correctId: 'b',
          explanation: "Le verre tulipe, ou le verre ISO normalisé, concentre les arômes tout en laissant assez d'espace pour les faire tourner. La flûte est faite pour les bulles, pas pour l'analyse d'un vin tranquille.",
        },
        {
          type: 'sort',
          id: 'dg_so3',
          instruction: 'VRAI ou FAUX sur la méthode de dégustation ?',
          cards: [
            {
              id: 'a',
              statement: 'Il faut se parfumer avant une dégustation.',
              isTrue: false,
              explanation: 'FAUX. Un parfum fort sature le nez et masque les arômes du vin. En dégustation professionnelle, on évite aussi le café, l\'ail et le tabac juste avant.',
            },
            {
              id: 'b',
              statement: 'Recracher est normal en dégustation.',
              isTrue: true,
              explanation: 'VRAI. Le crachoir existe pour cela : on goûte, on analyse, on recrache. Cela permet d\'enchaîner plusieurs vins sans être saturé d\'alcool.',
            },
            {
              id: 'c',
              statement: 'On peut juger la finale après avoir recraché.',
              isTrue: true,
              explanation: 'VRAI. La persistance aromatique se mesure après avoir avalé ou recraché : les arômes continuent de remonter par le nez pendant quelques secondes.',
            },
            {
              id: 'd',
              statement: 'Un seul verre suffit pour comparer deux vins.',
              isTrue: false,
              explanation: 'FAUX. Pour comparer honnêtement, il faut deux verres identiques, ou rincer le verre entre les deux. Sinon, les résidus du premier vin faussent le second.',
            },
            {
              id: 'e',
              statement: 'Un aliment très épicé avant la dégustation fausse le palais.',
              isTrue: true,
              explanation: 'VRAI. Le piment et les épices fortes modifient la perception de l\'acidité, du sucré et de l\'amertume. Mieux vaut goûter à jeun de saveurs intenses, ou attendre un peu.',
            },
          ],
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 5 — Les défauts
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'degustation_defauts',
      title: 'Reconnaître les défauts',
      emoji: '🩺',
      activities: [
        {
          type: 'slide',
          id: 'dg_s5',
          emoji: '🚫',
          title: 'Les défauts : ne pas se tromper',
          body: "Tous les drôles d'arômes ne sont pas des défauts. Un vin peut sentir le cuir, la truffe ou le sous-bois : ce sont des arômes tertiaires. Un défaut, lui, gâche le vin.\n\nTCA (goût de bouchon) : carton mouillé, cave humide, moisissure. Il vient souvent d'un liège contaminé. Le fruit disparaît et le vin paraît plat. Ce n'est pas dangereux, mais le vin est inacceptable.\n\nOxydation : pomme blette, noix, caramel, couleur brune. Un peu d'oxygène peut être recherché (vin jaune, certains xérès), mais une oxydation accidentelle est un défaut.\n\nAcidité volatile : vinaigre, vernis à ongles, colle. Un peu peut complexifier ; trop, c'est un défaut.\n\nBrettanomyces : écurie, cheval, pansement. À faible dose, certains y voient de la complexité ; à forte dose, le fruit disparaît.\n\nRéduction : œuf pourri, chou, allumette. Souvent, cela s'aère et disparaît : ce n'est pas toujours un défaut.\n\nLe dépôt et les cristaux de tartre ne sont pas des défauts : c'est de la matière naturelle.",
          highlight: 'TCA = carton mouillé · Oxydation = pomme blette · VA = vinaigre · Brett = écurie.',
          tip: "Au restaurant, si le vin sent le carton mouillé, fais-le remplacer : c'est un défaut de bouchon, pas une question de goût.",
        },
        {
          type: 'pair',
          id: 'dg_p3',
          instruction: 'Associe chaque défaut à son odeur caractéristique.',
          pairs: [
            { id: 'a', left: 'TCA (bouchon)', right: 'Carton mouillé' },
            { id: 'b', left: 'Oxydation', right: 'Pomme blette et noix' },
            { id: 'c', left: 'Acidité volatile', right: 'Vinaigre et vernis' },
            { id: 'd', left: 'Brettanomyces', right: 'Écurie et pansement' },
            { id: 'e', left: 'Réduction', right: 'Œuf pourri et chou' },
          ],
        },
        {
          type: 'qcm',
          id: 'dg_q5',
          question: 'Un vin « bouchonné »...',
          choices: [
            { id: 'a', label: 'Est un vin avec beaucoup de dépôt' },
            { id: 'b', label: 'Sent le carton mouillé et manque de fruit' },
            { id: 'c', label: 'Est un vin trop jeune' },
            { id: 'd', label: 'Est un vin trop sucré' },
          ],
          correctId: 'b',
          explanation: "Le goût de bouchon est causé par le TCA, un composé qui sent le carton mouillé ou la cave humide. Le vin perd son fruit et paraît plat. Ce n'est pas une question de préférence : c'est un défaut, et il doit être remplacé.",
        },
        {
          type: 'sort',
          id: 'dg_so4',
          instruction: 'VRAI ou FAUX sur les défauts du vin ?',
          cards: [
            {
              id: 'a',
              statement: 'Un dépôt au fond de la bouteille est toujours un défaut.',
              isTrue: false,
              explanation: 'FAUX. Un dépôt peut être du pigment, de la lie ou du tartre : c\'est naturel, surtout sur un vin rouge âgé. Il suffit de carafer ou de laisser la dernière goutte.',
            },
            {
              id: 'b',
              statement: 'Les cristaux de tartre sont un défaut grave.',
              isTrue: false,
              explanation: 'FAUX. Le tartre précipite quand le vin est stocké au froid. C\'est inoffensif et sans effet sur le goût, même si cela surprend dans le verre.',
            },
            {
              id: 'c',
              statement: 'Une oxydation peut être volontaire, comme dans le vin jaune.',
              isTrue: true,
              explanation: 'VRAI. Le vin jaune du Jura et certains xérès développent volontairement des arômes oxydatifs (noix, curry, pomme). Une oxydation accidentelle, elle, est un défaut.',
            },
            {
              id: 'd',
              statement: 'La réduction disparaît parfois après quelques minutes d\'aération.',
              isTrue: true,
              explanation: 'VRAI. Les notes d\'œuf pourri ou de chou viennent d\'un manque d\'oxygène. Un passage en carafe ou quelques tours de verre suffisent souvent à les faire disparaître.',
            },
            {
              id: 'e',
              statement: 'Le TCA se corrige en ajoutant du sucre.',
              isTrue: false,
              explanation: 'FAUX. Rien ne corrige le TCA dans le verre. La seule solution est de changer la bouteille ou de laisser le vin s\'aérer, ce qui n\'efface jamais complètement le défaut.',
            },
          ],
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 6 — En pratique
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'degustation_en_pratique',
      title: 'En pratique',
      emoji: '🍽️',
      activities: [
        {
          type: 'slide',
          id: 'dg_s6',
          emoji: '📝',
          title: 'Ta première fiche de dégustation',
          body: "Un bon commentaire suit toujours le même ordre : robe, nez, bouche, finale, conclusion. Par exemple : « Robe rubis clair, nez de cerise et de rose, bouche vive avec des tanins fins, finale de 8 secondes. Vin élégant, prêt à boire. »\n\nTrois bouteilles pour t'entraîner sans te ruiner :\n\n— Un Muscadet Sèvre-et-Maine sur lie (8-12 €) : robe pâle, agrumes, salinité, acidité vive, finale courte. Idéal pour apprendre la fraîcheur.\n— Un Bourgogne Pinot Noir (15-25 €) : robe rubis, cerise et sous-bois, tanins légers. Idéal pour apprendre la finesse.\n— Un Sauternes en demi-bouteille (20-30 €) : robe dorée, abricot, miel, botrytis, sucre équilibré par l'acidité. Idéal pour apprendre l'équilibre sucré-acide.\n\nGoûte-les dans cet ordre, du plus sec au plus sucré, et note une phrase par étape. La régularité vaut mieux que la quantité.",
          highlight: 'Robe → nez → bouche → finale → conclusion : toujours le même ordre.',
          tip: 'Chronomètre ta finale en secondes et note-la : c\'est la mesure la plus simple pour progresser.',
        },
        {
          type: 'qcm',
          id: 'dg_q6',
          question: 'Quel ordre est le plus logique pour une fiche de dégustation ?',
          choices: [
            { id: 'a', label: 'Bouche → robe → nez → finale' },
            { id: 'b', label: 'Robe → nez → bouche → finale' },
            { id: 'c', label: 'Finale → robe → nez → bouche' },
            { id: 'd', label: 'Nez → finale → robe → bouche' },
          ],
          correctId: 'b',
          explanation: "On commence par ce qui ne dépend pas du goût (la robe), puis on sent, on goûte, et on termine par la finale. Cette progression évite de mélanger les impressions et rend les commentaires comparables d'un vin à l'autre.",
        },
        {
          type: 'fill',
          id: 'dg_f3',
          instruction: 'Complète la phrase.',
          sentence: 'Un Sauternes est un vin ___ grâce à la pourriture noble.',
          options: ['sec', 'liquoreux', 'rosé', 'effervescent'],
          correctAnswer: 'liquoreux',
          explanation: "Le botrytis cinerea concentre les sucres et les arômes sur les raisins. Le vin reste équilibré grâce à une acidité élevée : sans elle, il serait écœurant. C'est le grand accord avec le Roquefort ou le foie gras.",
        },
        {
          type: 'pair',
          id: 'dg_p4',
          instruction: 'Associe chaque bouteille à ce qu\'elle t\'apprend.',
          pairs: [
            { id: 'a', left: 'Muscadet', right: 'Acidité et salinité' },
            { id: 'b', left: 'Bourgogne Pinot Noir', right: 'Tanins fins et finesse' },
            { id: 'c', left: 'Sauternes', right: 'Équilibre sucre / acidité' },
          ],
        },
        {
          type: 'spot',
          id: 'dg_sp4',
          question: 'Quel vin est le plus utile pour apprendre la fraîcheur saline ?',
          cards: [
            { id: 'a', emoji: '🌊', label: 'Muscadet' },
            { id: 'b', emoji: '🍯', label: 'Sauternes' },
            { id: 'c', emoji: '🍷', label: 'Barolo' },
            { id: 'd', emoji: '🍇', label: 'Porto' },
          ],
          correctId: 'a',
          explanation: "Le Muscadet, élevé sur lie, est le vin-école de la fraîcheur : acidité vive, notes d'agrumes et de sel, finale courte. Il montre ce que « vif » veut dire avant de passer à des vins plus riches.",
        },
      ],
    },
  ],
};
