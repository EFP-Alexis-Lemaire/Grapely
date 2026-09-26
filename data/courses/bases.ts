import type { Course } from '@/data/courseTypes';

export const BASES_COURSE: Course = {
  id: 'bases',
  title: 'Les bases du vin',
  color: '#6B4C9A',
  modules: [

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 1 — D'où vient le vin ?
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bases_origine',
      title: "D'où vient le vin ?",
      emoji: '🌱',
      activities: [
        {
          type: 'slide',
          id: 'b_s1',
          emoji: '🍇',
          title: 'Le vin, c\'est simple',
          body: 'Le vin, c\'est du jus de raisin fermenté.\n\nDes levures naturelles transforment le sucre du raisin en alcool. C\'est tout. Pas de magie — juste de la chimie et du temps.',
          highlight: 'Sucre + levures → alcool + CO₂',
          tip: 'L\'humanité fait du vin depuis plus de 8 000 ans.',
        },
        {
          type: 'slide',
          id: 'b_s2',
          emoji: '🗺️',
          title: 'La ceinture du vin',
          body: 'La vigne pousse entre 30° et 50° de latitude, au nord comme au sud.\n\nTrop chaud → raisins trop sucrés, vins lourds.\nTrop froid → raisins pas mûrs, vins acides.\n\nLa zone idéale s\'appelle la "ceinture viticole".',
          highlight: '🌍 France · Italie · Espagne · Chili · Australie · Afrique du Sud',
        },
        {
          type: 'qcm',
          id: 'b_q1',
          question: 'Qu\'est-ce que la fermentation dans la fabrication du vin ?',
          choices: [
            { id: 'a', label: 'Le raisin est pressé pour extraire le jus' },
            { id: 'b', label: 'Des levures transforment le sucre en alcool' },
            { id: 'c', label: 'Le vin est mis en bouteille' },
            { id: 'd', label: 'La vigne pousse au soleil' },
          ],
          correctId: 'b',
          explanation: 'La fermentation est l\'étape clé : des levures (micro-organismes naturels) transforment le sucre du raisin en alcool et en CO₂. C\'est ce qui crée le vin.',
        },
        {
          type: 'spot',
          id: 'b_sp1',
          question: 'Quelle image représente l\'étape de la FERMENTATION ?',
          cards: [
            { id: 'a', emoji: '✂️', label: 'Taille de la vigne' },
            { id: 'b', emoji: '🧺', label: 'Vendanges' },
            { id: 'c', emoji: '🫧', label: 'Cuve qui bouillonne' },
            { id: 'd', emoji: '🍾', label: 'Mise en bouteille' },
          ],
          correctId: 'c',
          explanation: 'La fermentation, c\'est quand le jus de raisin "bouillonne" dans la cuve : les levures mangent le sucre et produisent de l\'alcool et du CO₂.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 2 — Rouge, blanc, rosé : comment ça marche ?
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bases_couleurs',
      title: 'Rouge, blanc, rosé',
      emoji: '🎨',
      activities: [
        {
          type: 'slide',
          id: 'b_s3',
          emoji: '🍷',
          title: 'La couleur vient de la peau',
          body: 'Tous les raisins ont un jus presque incolore. La couleur du vin vient de la PEAU du raisin, pas du jus.\n\nVin rouge → raisins noirs, jus fermenté avec les peaux\nVin blanc → raisins blancs (ou noirs sans les peaux)\nVin rosé → raisins noirs, contact court avec les peaux',
          highlight: 'La couleur = la durée de contact avec les peaux',
          tip: 'Le Champagne Blanc de Noirs est blanc mais fait à partir de raisins noirs !',
        },
        {
          type: 'sort',
          id: 'b_so1',
          instruction: 'VRAI ou FAUX ? Swipe à droite pour VRAI, à gauche pour FAUX.',
          cards: [
            {
              id: 'c1',
              statement: 'Un rosé est fait en mélangeant du vin rouge et du vin blanc.',
              isTrue: false,
              explanation: 'FAUX (sauf en Champagne !). Le rosé est fait avec des raisins noirs dont les peaux ont été en contact avec le jus pendant seulement quelques heures.',
            },
            {
              id: 'c2',
              statement: 'On peut faire du vin blanc avec des raisins noirs.',
              isTrue: true,
              explanation: 'VRAI ! Le jus d\'un raisin noir est presque incolore. Si on enlève les peaux rapidement, on obtient un vin blanc. C\'est le cas du Champagne Blanc de Noirs.',
            },
            {
              id: 'c3',
              statement: 'La couleur rouge d\'un vin vient de pigments ajoutés.',
              isTrue: false,
              explanation: 'FAUX. La couleur vient naturellement des anthocyanes, des pigments présents dans la peau du raisin. Aucun colorant n\'est ajouté dans un vin de qualité.',
            },
            {
              id: 'c4',
              statement: 'Plus un vin rouge vieillit, plus il devient clair.',
              isTrue: true,
              explanation: 'VRAI ! Avec l\'âge, les pigments se déposent au fond de la bouteille (c\'est le sédiment) et le vin passe du violet au rouge brique, voire au brun.',
            },
            {
              id: 'c5',
              statement: 'Les bulles d\'un Champagne sont dues au raisin pétillant.',
              isTrue: false,
              explanation: 'FAUX. Les bulles du Champagne sont créées par une seconde fermentation en bouteille. On ajoute du sucre et des levures après la mise en bouteille.',
            },
          ],
        },
        {
          type: 'fill',
          id: 'b_f1',
          instruction: 'Complète la phrase avec le bon mot.',
          sentence: 'La couleur d\'un vin rouge vient de la ___ du raisin.',
          options: ['pépins', 'peau', 'jus', 'rafle'],
          correctAnswer: 'peau',
          explanation: 'La peau contient les anthocyanes, les pigments naturels responsables de la couleur rouge. C\'est pourquoi plus les peaux restent en contact longtemps avec le jus, plus le vin est foncé.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 3 — Le cépage : l'ADN du vin
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bases_cepages',
      title: "Le cépage, c'est quoi ?",
      emoji: '🍇',
      activities: [
        {
          type: 'slide',
          id: 'b_s4',
          emoji: '🧬',
          title: 'Le cépage = la variété de raisin',
          body: 'Un cépage, c\'est une variété de raisin. Comme il existe des centaines de variétés de pommes (Golden, Granny Smith...), il existe des milliers de cépages.\n\nChaque cépage donne des arômes, une acidité, un corps différents. C\'est l\'ADN du vin.',
          highlight: '10 000+ cépages dans le monde. ~100 utilisés en vinification.',
          tip: 'En France, les cépages ne figurent souvent pas sur l\'étiquette — contrairement au Nouveau Monde.',
        },
        {
          type: 'slide',
          id: 'b_s5',
          emoji: '🎯',
          title: 'Les 6 grands cépages à connaître',
          body: 'ROUGES\n🔴 Cabernet Sauvignon → cassis, poivron, tannique\n🔴 Merlot → prune, chocolat, rond\n🔴 Pinot Noir → cerise, rose, délicat\n\nBLANCS\n⚪ Chardonnay → pomme, beurre, polyvalent\n⚪ Sauvignon Blanc → citron, herbe, vif\n⚪ Riesling → pêche, pétrole, acide',
          highlight: 'Ces 6 cépages représentent plus de 50% du vin mondial.',
        },
        {
          type: 'pair',
          id: 'b_p1',
          instruction: 'Associe chaque cépage à son arôme caractéristique.',
          pairs: [
            { id: 'p1', left: '🔴 Pinot Noir',         right: '🍒 Cerise & rose' },
            { id: 'p2', left: '⚪ Chardonnay',          right: '🍎 Pomme & beurre' },
            { id: 'p3', left: '🔴 Cabernet Sauvignon',  right: '🫐 Cassis & poivron' },
            { id: 'p4', left: '⚪ Sauvignon Blanc',     right: '🍋 Citron & herbe coupée' },
          ],
        },
        {
          type: 'qcm',
          id: 'b_q2',
          question: 'Le Chardonnay est un cépage...',
          choices: [
            { id: 'a', label: 'Rouge, originaire de Bordeaux' },
            { id: 'b', label: 'Blanc, originaire de Bourgogne' },
            { id: 'c', label: 'Rosé, originaire de Provence' },
            { id: 'd', label: 'Blanc, originaire d\'Alsace' },
          ],
          correctId: 'b',
          explanation: 'Le Chardonnay est le cépage blanc roi de la Bourgogne. Il est à l\'origine du Chablis, des grands Bourgognes blancs et du Champagne (en partie). Il est aujourd\'hui planté dans le monde entier.',
        },
        {
          type: 'spot',
          id: 'b_sp2',
          question: 'Quel cépage donne typiquement des arômes de CASSIS et de POIVRON VERT ?',
          cards: [
            { id: 'a', emoji: '🍒', label: 'Pinot Noir' },
            { id: 'b', emoji: '🫐', label: 'Cabernet Sauvignon' },
            { id: 'c', emoji: '🍋', label: 'Sauvignon Blanc' },
            { id: 'd', emoji: '🍑', label: 'Riesling' },
          ],
          correctId: 'b',
          explanation: 'Le Cabernet Sauvignon est reconnaissable à ses arômes de cassis, de poivron vert et de cèdre. C\'est le cépage roi de Bordeaux et de Napa Valley.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 4 — Terroir, région, appellation : la règle d'or
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bases_terroir',
      title: 'Région ≠ Appellation ≠ Cépage',
      emoji: '🗺️',
      activities: [
        {
          type: 'slide',
          id: 'b_s6',
          emoji: '🧩',
          title: 'La règle d\'or du vin français',
          body: 'En France, le vin est identifié par son LIEU, pas son cépage.\n\nRÉGION → vaste territoire (ex: Bourgogne)\nAPPELLATION → zone précise avec règles strictes (ex: Chablis)\nCÉPAGE → la variété de raisin (ex: Chardonnay)',
          highlight: 'Chablis = région Bourgogne + appellation Chablis + cépage Chardonnay',
          tip: 'Au Nouveau Monde (Chili, USA...), c\'est l\'inverse : on met le cépage sur l\'étiquette.',
        },
        {
          type: 'slide',
          id: 'b_s7',
          emoji: '🌍',
          title: 'Le terroir',
          body: 'Le "terroir" c\'est l\'ensemble des facteurs naturels qui influencent un vin :\n\n🪨 Le sol (calcaire, argile, granit...)\n☀️ Le climat (chaud, frais, humide...)\n📐 L\'exposition (pente, orientation...)\n🌊 La proximité de l\'eau',
          highlight: 'Un même Chardonnay planté à Chablis (nord) et en Mâconnais (sud) donnera deux vins complètement différents.',
          tip: 'C\'est pour ça que les Français sont obsédés par l\'origine du vin, pas juste le cépage !',
        },
        {
          type: 'fill',
          id: 'b_f2',
          instruction: 'Complète avec le bon terme.',
          sentence: 'Le Chablis est une ___ de la région Bourgogne.',
          options: ['cépage', 'appellation', 'millésime', 'cave'],
          correctAnswer: 'appellation',
          explanation: 'Le Chablis est une appellation — une zone géographique délimitée avec des règles de production précises. Elle fait partie de la grande région Bourgogne, et utilise exclusivement le cépage Chardonnay.',
        },
        {
          type: 'sort',
          id: 'b_so2',
          instruction: 'VRAI ou FAUX ?',
          cards: [
            {
              id: 'd1',
              statement: '"Bourgogne" sur une étiquette indique le cépage utilisé.',
              isTrue: false,
              explanation: 'FAUX. "Bourgogne" indique la région. Le cépage n\'est généralement pas précisé sur les vins français — en Bourgogne, c\'est implicitement Pinot Noir (rouge) ou Chardonnay (blanc).',
            },
            {
              id: 'd2',
              statement: 'Deux vins du même cépage peuvent être très différents selon leur terroir.',
              isTrue: true,
              explanation: 'VRAI. C\'est toute la magie du terroir. Un Chardonnay de Chablis (sol calcaire, climat frais) sera minéral et tendu. Un Chardonnay de Mâconnais (plus au sud, plus chaud) sera plus mûr et fruité.',
            },
            {
              id: 'd3',
              statement: 'Une appellation garantit la qualité d\'un vin.',
              isTrue: false,
              explanation: 'FAUX. Une appellation garantit l\'ORIGINE et le RESPECT DE RÈGLES de production (cépage autorisé, rendement max...). Mais la qualité dépend aussi du vigneron, du millésime et du soin apporté.',
            },
          ],
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 5 — Lire une étiquette & sensations en bouche
    // (La dégustation pratique est dans l'app Dégustation)
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bases_degustation',
      title: 'Lire une étiquette',
      emoji: '🏷️',
      activities: [
        {
          type: 'slide',
          id: 'b_s8',
          emoji: '🏷️',
          title: 'Décrypter une étiquette',
          body: 'Sur une étiquette française, tu trouveras :\n\n📍 L\'appellation / région (souvent en grand)\n📅 Le millésime — l\'année de récolte\n🏰 Le domaine / château / producteur\n📊 Le degré d\'alcool (en % vol)\n🏷️ La mention de qualité (AOP, IGP...)',
          highlight: 'Le millésime = l\'année de récolte, pas de mise en bouteille.',
          tip: 'Un bon millésime = une année météo idéale pour les raisins. 2015, 2018, 2019 sont réputés exceptionnels en Bourgogne.',
        },
        {
          type: 'spot',
          id: 'b_sp3',
          question: 'Sur une étiquette, que signifie "2019" ?',
          cards: [
            { id: 'a', emoji: '📅', label: 'L\'année de mise en bouteille' },
            { id: 'b', emoji: '🍇', label: 'L\'année de récolte du raisin' },
            { id: 'c', emoji: '🏰', label: 'L\'année de création du domaine' },
            { id: 'd', emoji: '🚚', label: 'L\'année de livraison' },
          ],
          correctId: 'b',
          explanation: 'Le millésime indique l\'année où les raisins ont été récoltés. C\'est une information clé : les conditions météo de cette année influencent directement la qualité et le style du vin.',
        },
        {
          type: 'slide',
          id: 'b_s9b',
          emoji: '👄',
          title: 'Ce qu\'on ressent en bouche',
          body: '🍋 ACIDITÉ\nTu salives ? Tu sens une pointe fraîche ou piquante ? C\'est l\'acidité. Elle donne de la vivacité au vin.\n\n🍯 SUCROSITÉ\nSensation ronde, douce, veloutée. Présente dans les vins moelleux ou liquoreux.\n\n🔥 ALCOOL\nUne légère chaleur qui monte en fin de bouche. Plus un vin est alcoolisé (>14%), plus cette chaleur est présente.\n\n🌿 TANINS (vins rouges uniquement)\nTu connais la sensation d\'une tasse de thé très infusé qui assèche la bouche ? C\'est exactement les tanins. Ils viennent de la peau et des pépins du raisin rouge.',
          highlight: 'Tanins = la sensation d\'assèchement en bouche. Présents uniquement dans les vins rouges.',
          tip: 'Un Pinot Noir a des tanins fins et légers. Un Cabernet Sauvignon a des tanins puissants et marqués.',
        },
        {
          type: 'pair',
          id: 'b_p2',
          instruction: 'Associe chaque sensation à ce qu\'on ressent vraiment en bouche.',
          pairs: [
            { id: 'pp1', left: '🍋 Acidité',   right: 'Ça fait saliver, sensation fraîche' },
            { id: 'pp2', left: '🌿 Tanins',    right: 'Bouche qui s\'assèche, comme du thé fort' },
            { id: 'pp3', left: '🔥 Alcool',    right: 'Chaleur qui monte en fin de bouche' },
            { id: 'pp4', left: '🍯 Sucrosité', right: 'Impression ronde et douce' },
          ],
        },
        {
          type: 'qcm',
          id: 'b_q3',
          question: 'La "finale" d\'un vin, c\'est...',
          choices: [
            { id: 'a', label: 'La dernière gorgée de la bouteille' },
            { id: 'b', label: 'La durée des arômes qui persistent en bouche après avoir avalé' },
            { id: 'c', label: 'Le goût ressenti lors du premier nez' },
            { id: 'd', label: 'Le prix final après réduction' },
          ],
          correctId: 'b',
          explanation: 'La finale (ou persistance aromatique) est la durée pendant laquelle les arômes restent en bouche après avoir avalé. Un grand vin peut avoir une finale de 10 à 20 secondes ou plus.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 6 — Test final : valide tes connaissances
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bases_test_final',
      title: 'Test final',
      emoji: '🏆',
      activities: [
        {
          type: 'slide',
          id: 'tf_intro',
          emoji: '🏆',
          title: 'Le test final !',
          body: 'Tu as parcouru les 5 modules des bases du vin.\n\nCe test récapitulatif mélange des questions sur tout ce que tu as appris.\n\nRéussis-le pour débloquer ton badge "Les bases du vin" et gagner 100 XP bonus !',
          highlight: '10 questions · Rechargeable à l\'infini · Badge à la clé',
          tip: 'Pas de panique : tu peux rejouer le test autant de fois que tu veux.',
        },
        {
          type: 'qcm',
          id: 'tf_q1',
          question: 'Comment appelle-t-on la transformation du sucre en alcool lors de la fabrication du vin ?',
          choices: [
            { id: 'a', label: 'La distillation' },
            { id: 'b', label: 'La fermentation' },
            { id: 'c', label: 'La macération' },
            { id: 'd', label: 'La filtration' },
          ],
          correctId: 'b',
          explanation: 'La fermentation est l\'étape clé : des levures transforment le sucre du raisin en alcool et en CO₂. Sans fermentation, pas de vin !',
        },
        {
          type: 'spot',
          id: 'tf_sp1',
          question: 'D\'où vient la couleur d\'un vin rouge ?',
          cards: [
            { id: 'a', emoji: '🍇', label: 'Du jus du raisin' },
            { id: 'b', emoji: '🌿', label: 'Des feuilles de vigne' },
            { id: 'c', emoji: '🫧', label: 'De la peau du raisin' },
            { id: 'd', emoji: '🪨', label: 'Du sol argileux' },
          ],
          correctId: 'c',
          explanation: 'La peau du raisin contient des anthocyanes, les pigments naturels responsables de la couleur rouge. Plus la peau reste en contact avec le jus, plus le vin est foncé.',
        },
        {
          type: 'fill',
          id: 'tf_f1',
          instruction: 'Complète la phrase.',
          sentence: 'Le Pinot Noir est un cépage ___ originaire de Bourgogne.',
          options: ['blanc', 'rouge', 'rosé', 'pétillant'],
          correctAnswer: 'rouge',
          explanation: 'Le Pinot Noir est un cépage rouge — c\'est lui qui produit les grands vins rouges de Bourgogne comme la Romanée-Conti ou le Gevrey-Chambertin.',
        },
        {
          type: 'sort',
          id: 'tf_so1',
          instruction: 'VRAI ou FAUX ?',
          cards: [
            {
              id: 'tf_c1',
              statement: 'Le Chardonnay est le cépage blanc le plus planté au monde.',
              isTrue: true,
              explanation: 'VRAI. Le Chardonnay est effectivement le cépage blanc le plus répandu dans le monde. Il s\'adapte à tous les climats et donne des vins très variés, du Chablis minéral au Chardonnay beurré de Meursault.',
            },
            {
              id: 'tf_c2',
              statement: 'En France, les étiquettes de vin indiquent toujours le cépage utilisé.',
              isTrue: false,
              explanation: 'FAUX. En France, les vins sont identifiés par leur région et appellation, pas par leur cépage. Un "Chablis" sous-entend du Chardonnay, un "Bourgogne rouge" sous-entend du Pinot Noir — mais c\'est rarement écrit.',
            },
            {
              id: 'tf_c3',
              statement: 'Un rosé est fait en mélangeant du vin rouge et du blanc.',
              isTrue: false,
              explanation: 'FAUX (sauf en Champagne). Le rosé est généralement fait avec des raisins noirs dont les peaux ont été en contact avec le jus pendant quelques heures seulement, lui donnant une légère couleur rose.',
            },
          ],
        },
        {
          type: 'qcm',
          id: 'tf_q2',
          question: 'Qu\'est-ce qu\'une "appellation" en vin ?',
          choices: [
            { id: 'a', label: 'Le nom du château ou domaine producteur' },
            { id: 'b', label: 'Une zone géographique délimitée avec des règles de production précises' },
            { id: 'c', label: 'La variété de raisin utilisée' },
            { id: 'd', label: 'L\'année de récolte du raisin' },
          ],
          correctId: 'b',
          explanation: 'Une appellation (AOP) est une zone géographique précise avec des règles strictes : cépage autorisé, rendement maximum, méthodes de culture... Le Chablis, le Bordeaux ou le Champagne sont des appellations.',
        },
        {
          type: 'pair',
          id: 'tf_p1',
          instruction: 'Associe chaque cépage à sa description.',
          pairs: [
            { id: 'tfp1', left: '🔴 Cabernet Sauvignon', right: '🫐 Cassis & tannique' },
            { id: 'tfp2', left: '⚪ Chardonnay',          right: '🍎 Pomme & beurre' },
            { id: 'tfp3', left: '🔴 Pinot Noir',          right: '🍒 Cerise & délicat' },
          ],
        },
        {
          type: 'spot',
          id: 'tf_sp2',
          question: 'Qu\'est-ce que le "terroir" d\'un vin ?',
          cards: [
            { id: 'a', emoji: '🧑‍🍳', label: 'Les techniques du vigneron' },
            { id: 'b', emoji: '🌍', label: 'Le sol, le climat et l\'environnement naturel' },
            { id: 'c', emoji: '📦', label: 'Le type de barrique utilisée' },
            { id: 'd', emoji: '💰', label: 'Le prix de vente du vin' },
          ],
          correctId: 'b',
          explanation: 'Le terroir englobe tous les facteurs naturels du lieu : le sol, le climat, l\'exposition, la topographie. C\'est pour ça que deux vins du même cépage peuvent être très différents selon leur origine.',
        },
        {
          type: 'fill',
          id: 'tf_f2',
          instruction: 'Complète la phrase.',
          sentence: 'Sur une étiquette, le ___ indique l\'année de récolte du raisin.',
          options: ['domaine', 'millésime', 'cépage', 'degré'],
          correctAnswer: 'millésime',
          explanation: 'Le millésime est l\'année où les raisins ont été récoltés. C\'est une info clé : les conditions météo de cette année influencent directement le style et la qualité du vin.',
        },
        {
          type: 'qcm',
          id: 'tf_q3',
          question: 'Quelle sensation les TANINS procurent-ils en bouche ?',
          choices: [
            { id: 'a', label: 'Une impression de fraîcheur et de salivation' },
            { id: 'b', label: 'Une chaleur qui monte en fin de bouche' },
            { id: 'c', label: 'Une sensation d\'assèchement, comme du thé fort' },
            { id: 'd', label: 'Une impression ronde et douce' },
          ],
          correctId: 'c',
          explanation: 'Les tanins donnent une sensation d\'assèchement et de légère rugosité en bouche — comme une tasse de thé très infusé. Ils viennent de la peau et des pépins du raisin rouge, et s\'adoucissent avec l\'âge.',
        },
        {
          type: 'qcm',
          id: 'tf_q4',
          question: 'Quel cépage est utilisé pour produire du Chablis ?',
          choices: [
            { id: 'a', label: 'Pinot Noir' },
            { id: 'b', label: 'Cabernet Sauvignon' },
            { id: 'c', label: 'Chardonnay' },
            { id: 'd', label: 'Riesling' },
          ],
          correctId: 'c',
          explanation: 'Le Chablis est une appellation de Bourgogne qui utilise exclusivement le Chardonnay. Son sol kimméridgien (calcaire marin) lui donne ses arômes iodés et sa minéralité unique.',
        },
      ],
    },
  ],
};
