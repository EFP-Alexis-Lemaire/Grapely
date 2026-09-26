import type { Course } from '@/data/courseTypes';

export const BOURGOGNE_COURSE: Course = {
  id: 'bourgogne',
  title: 'Bourgogne',
  color: '#8B0030',
  modules: [

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 1 — La Bourgogne sur la carte
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bourg_geo',
      title: 'La région sur la carte',
      emoji: '🗺️',
      activities: [
        {
          type: 'slide',
          id: 'bg_s1',
          emoji: '🗺️',
          title: 'La Bourgogne, où ça ?',
          body: 'La Bourgogne se trouve dans le centre-est de la France, à environ 300 km au sud-est de Paris.\n\nC\'est une région allongée du nord au sud, entre Auxerre (nord) et Mâcon (sud). Elle longe la vallée de la Saône.\n\nCette position géographique est clé : elle est à la limite entre climat continental (chaud/froid) et influences méditerranéennes.',
          highlight: 'Bourgogne = axe nord-sud · Paris → Dijon → Mâcon',
          tip: 'La Bourgogne est traversée par l\'autoroute A6, surnommée "l\'autoroute du Soleil". C\'est littéralement la route du vin !',
        },
        {
          type: 'map',
          id: 'bg_m1',
          question: 'Où se trouve la Bourgogne sur la carte de France ?',
          mapKey: 'france',
          zones: [
            { id: 'nord', label: 'Normandie', x: 0.28, y: 0.18 },
            { id: 'bourgogne', label: 'Bourgogne', x: 0.58, y: 0.48 },
            { id: 'bordeaux', label: 'Bordeaux', x: 0.25, y: 0.62 },
            { id: 'alsace', label: 'Alsace', x: 0.78, y: 0.32 },
            { id: 'rhone', label: 'Vallée du Rhône', x: 0.65, y: 0.68 },
          ],
          correctId: 'bourgogne',
          explanation: 'La Bourgogne est dans le centre-est de la France. Elle s\'étend de Chablis (au nord, proche de Paris) jusqu\'à Mâcon (au sud). Dijon en est la capitale.',
        },
        {
          type: 'slide',
          id: 'bg_s2',
          emoji: '📍',
          title: 'Les 5 grandes zones de Bourgogne',
          body: 'Du nord au sud :\n\n1️⃣ CHABLIS — au nord-ouest, blanc sec et minéral\n2️⃣ CÔTE DE NUITS — au nord de Dijon, grands rouges\n3️⃣ CÔTE DE BEAUNE — sud de Dijon, rouges ET blancs\n4️⃣ CÔTE CHALONNAISE — entre Beaune et Mâcon\n5️⃣ MÂCONNAIS — au sud, Chardonnay généreux',
          highlight: 'La Côte d\'Or = Côte de Nuits + Côte de Beaune. C\'est le cœur de la Bourgogne.',
          tip: 'La Côte d\'Or est un département français. Son nom vient des reflets dorés des vignes en automne.',
        },
        {
          type: 'map',
          id: 'bg_m2',
          question: 'Quelle zone de Bourgogne est célèbre pour ses GRANDS ROUGES comme le Gevrey-Chambertin ?',
          mapKey: 'bourgogne',
          zones: [
            { id: 'chablis',    label: 'Chablis',       x: 0.32, y: 0.12 },
            { id: 'cote_nuits', label: 'Côte de Nuits', x: 0.52, y: 0.34 },
            { id: 'cote_beaune',label: 'Côte de Beaune',x: 0.52, y: 0.52 },
            { id: 'chalonnaise',label: 'Chalonnaise',   x: 0.52, y: 0.68 },
            { id: 'maconnais',  label: 'Mâconnais',     x: 0.52, y: 0.84 },
          ],
          correctId: 'cote_nuits',
          explanation: 'La Côte de Nuits (au nord de Dijon) produit les plus grands vins rouges de Bourgogne : Gevrey-Chambertin, Vosne-Romanée, Chambolle-Musigny, Nuits-Saint-Georges.',
        },
        {
          type: 'qcm',
          id: 'bg_q1',
          question: 'Quelle ville est la capitale de la Bourgogne et siège des grandes maisons de négoce ?',
          choices: [
            { id: 'a', label: 'Mâcon' },
            { id: 'b', label: 'Auxerre' },
            { id: 'c', label: 'Dijon' },
            { id: 'd', label: 'Beaune' },
          ],
          correctId: 'c',
          explanation: 'Dijon est la capitale régionale de la Bourgogne. Beaune est la "capitale des vins" — c\'est là que se trouvent la plupart des grandes maisons de négoce et les Hospices de Beaune.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 2 — Histoire & terroir
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bourg_histoire',
      title: 'Histoire & terroir',
      emoji: '⛪',
      activities: [
        {
          type: 'slide',
          id: 'bg_s3',
          emoji: '⛪',
          title: 'Les moines, les Ducs et la Révolution',
          body: 'Le vignoble bourguignon a été façonné par trois grandes forces :\n\n⛪ LES MOINES (VIIe-XVe s.)\nLes cisterciens observaient minutieusement chaque parcelle, goûtaient la terre. Ils ont défini les premiers "climats".\n\n👑 LES DUCS DE BOURGOGNE (XIVe-XVe s.)\nIls ont promu les vins bourguignons dans toute l\'Europe et banni le Gamay pour imposer le Pinot Noir.\n\n🏛️ LA RÉVOLUTION (1789)\nLes vignes des monastères ont été confisquées et redistribuées en petites parcelles — d\'où le morcellement unique de la Bourgogne.',
          highlight: 'Les Ducs ont dit : "Le Pinot Noir seulement — pas de Gamay !"',
          tip: 'Cette redistribution explique pourquoi une même appellation peut appartenir à des dizaines de propriétaires différents.',
        },
        {
          type: 'slide',
          id: 'bg_s4',
          emoji: '🏛️',
          title: 'Les Climats — patrimoine UNESCO',
          body: 'En Bourgogne, un "climat" est une parcelle précisément délimitée avec un nom propre.\n\nChaque climat a un microterroir unique : sol différent, exposition différente, résultat différent.\n\nIl y en a plus de 1 200 en Côte d\'Or !\n\nEn 2015, les Climats de Bourgogne ont été inscrits au patrimoine mondial de l\'UNESCO — au même titre que la cathédrale Notre-Dame.',
          highlight: '1 200 Climats · UNESCO 2015 · Parcelles nommées depuis le Moyen Âge',
          tip: 'Certains Climats font quelques centaines de mètres carrés seulement. La Romanée-Conti fait 1,8 hectare — soit environ 3 terrains de football.',
        },
        {
          type: 'sort',
          id: 'bg_so1',
          instruction: 'VRAI ou FAUX sur l\'histoire de la Bourgogne ?',
          cards: [
            {
              id: 'h1',
              statement: 'Les moines cisterciens ont contribué à définir les premiers "Climats" de Bourgogne.',
              isTrue: true,
              explanation: 'VRAI. Les moines observaient chaque parcelle avec une précision scientifique pour l\'époque : goût de la terre, drainage, exposition... C\'est l\'origine du concept de terroir.',
            },
            {
              id: 'h2',
              statement: 'Les Ducs de Bourgogne ont imposé le Chardonnay au détriment du Pinot Gris.',
              isTrue: false,
              explanation: 'FAUX. Les Ducs ont imposé le PINOT NOIR pour les rouges et banni le Gamay (jugé "déloyal" car trop productif et peu qualitatif). Le Chardonnay pour les blancs était déjà bien implanté.',
            },
            {
              id: 'h3',
              statement: 'La Révolution française a contribué au morcellement du vignoble bourguignon.',
              isTrue: true,
              explanation: 'VRAI. Les vignes appartenant aux monastères ont été confisquées et vendues par petites parcelles à de nombreux propriétaires différents. C\'est pourquoi on peut avoir 30 producteurs sur un seul appellation.',
            },
            {
              id: 'h4',
              statement: 'Les Climats de Bourgogne sont inscrits au patrimoine de l\'UNESCO depuis 1990.',
              isTrue: false,
              explanation: 'FAUX. L\'inscription UNESCO date de 2015. C\'est une reconnaissance récente de l\'importance culturelle et historique de ce système de parcelles nommées unique au monde.',
            },
          ],
        },
        {
          type: 'fill',
          id: 'bg_f1',
          instruction: 'Complète avec le bon terme.',
          sentence: 'En Bourgogne, une parcelle précisément délimitée avec un nom propre s\'appelle un ___.',
          options: ['millésime', 'climat', 'terroir', 'domaine'],
          correctAnswer: 'climat',
          explanation: 'Un "climat" est le terme bourguignon pour désigner une parcelle de vigne délimitée par ses caractéristiques naturelles propres. Il y en a plus de 1 200 en Côte d\'Or, chacun avec son nom historique.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 3 — Cépages & styles
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bourg_cepages',
      title: 'Cépages & styles',
      emoji: '🍇',
      activities: [
        {
          type: 'slide',
          id: 'bg_s5',
          emoji: '🍇',
          title: 'Pinot Noir & Chardonnay — les rois',
          body: '🔴 PINOT NOIR\nCépage rouge unique en Bourgogne (hors Beaujolais). Fin, délicat, arômes de cerise, rose, sous-bois. Tanins soyeux. Très sensible au terroir.\n\n⚪ CHARDONNAY\nCépage blanc dominant. Du Chablis tendu et minéral au Meursault beurré et opulent — tout dépend du lieu.\n\n🟡 ALIGOTÉ\nCépage blanc secondaire, moins noble. Vif et acide. Base du Kir (vin + crème de cassis).',
          highlight: 'Pinot Noir = rouge bourguignon · Chardonnay = blanc bourguignon',
          tip: 'Le Gamay (cépage du Beaujolais) est interdit en Bourgogne sur les appellations communales depuis Philippe le Hardi au XIVe siècle.',
        },
        {
          type: 'pair',
          id: 'bg_p1',
          instruction: 'Associe chaque zone à son cépage dominant et son style.',
          pairs: [
            { id: 'pp1', left: 'Chablis', right: 'Chardonnay — minéral & iodé' },
            { id: 'pp2', left: 'Côte de Nuits', right: 'Pinot Noir — structuré & profond' },
            { id: 'pp3', left: 'Côte de Beaune', right: 'Chardonnay — beurré & opulent' },
            { id: 'pp4', left: 'Mâconnais', right: 'Chardonnay — fruité & accessible' },
          ],
        },
        {
          type: 'qcm',
          id: 'bg_q2',
          question: 'Qu\'est-ce qui distingue un Chablis d\'un Meursault alors que tous deux sont des Chardonnay ?',
          choices: [
            { id: 'a', label: 'Le cépage — Chablis utilise l\'Aligoté' },
            { id: 'b', label: 'Le terroir — sol différent, climat différent, style différent' },
            { id: 'c', label: 'Le millésime — ils ne peuvent être produits la même année' },
            { id: 'd', label: 'La vinification — le Meursault est toujours pétillant' },
          ],
          correctId: 'b',
          explanation: 'Chablis pousse sur des sols kimméridgiens (calcaire marin) dans un climat frais → vin tendu, minéral, iodé. Meursault est en Côte de Beaune, climat plus doux, sols argileux → vin plus gras, beurré, avec de la rondeur. Même cépage, terroirs opposés.',
        },
        {
          type: 'spot',
          id: 'bg_sp1',
          question: 'Quel cépage donne typiquement des arômes de CERISE et de ROSE dans les vins de Bourgogne ?',
          cards: [
            { id: 'a', emoji: '🍒', label: 'Pinot Noir' },
            { id: 'b', emoji: '🍎', label: 'Chardonnay' },
            { id: 'c', emoji: '🍋', label: 'Aligoté' },
            { id: 'd', emoji: '🍇', label: 'Gamay' },
          ],
          correctId: 'a',
          explanation: 'Le Pinot Noir bourguignon est caractérisé par ses arômes de cerise, fraise, rose et violette quand il est jeune. En vieillissant, il développe des notes de sous-bois, de truffe et de cuir — c\'est sa complexité légendaire.',
        },
        {
          type: 'label',
          id: 'bg_l1',
          instruction: 'Replace les cépages sur la bonne zone de Bourgogne.',
          mapKey: 'bourgogne_cepages',
          items: [
            { number: 1, correctLabel: 'Chardonnay (Chablis)',                       hint: '🧭 Tout au nord, proche d\'Auxerre' },
            { number: 2, correctLabel: 'Pinot Noir (Côte de Nuits)',                  hint: '🧭 Nord de Dijon — grands rouges' },
            { number: 3, correctLabel: 'Pinot Noir + Chardonnay (Côte de Beaune)',   hint: '🧭 Au sud de Dijon — Beaune, Meursault' },
            { number: 4, correctLabel: 'Chardonnay (Mâconnais)',                     hint: '🧭 Tout au sud — Mâcon, Pouilly-Fuissé' },
          ],
          options: [
            'Chardonnay (Chablis)',
            'Pinot Noir (Côte de Nuits)',
            'Pinot Noir + Chardonnay (Côte de Beaune)',
            'Chardonnay (Mâconnais)',
            'Gamay (Beaujolais)',
            'Aligoté (Bouzeron)',
          ],
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 4 — Appellations & hiérarchie
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bourg_appellations',
      title: 'Appellations & hiérarchie',
      emoji: '🏆',
      activities: [
        {
          type: 'slide',
          id: 'bg_s6',
          emoji: '🏆',
          title: 'La pyramide des appellations',
          body: 'La Bourgogne a 4 niveaux de qualité, du plus large au plus précis :\n\n4️⃣ BOURGOGNE RÉGIONAL\nToute la région. Ex : "Bourgogne rouge", "Bourgogne Aligoté"\n\n3️⃣ VILLAGE / COMMUNAL\nUne commune. Ex : "Gevrey-Chambertin", "Meursault"\n\n2️⃣ PREMIER CRU (1er Cru)\nUne parcelle identifiée dans une commune. Ex : "Gevrey-Chambertin 1er Cru Cazetiers"\n\n1️⃣ GRAND CRU\nLes meilleures parcelles. Nom propre seul. Ex : "Chambertin", "Montrachet"',
          highlight: 'Plus c\'est précis → plus c\'est cher → plus le terroir est exceptionnel',
          tip: 'Il y a 33 Grands Crus en Bourgogne. La Romanée-Conti est le plus célèbre (et le plus cher) au monde.',
        },
        {
          type: 'spot',
          id: 'bg_sp2',
          question: 'Sur une étiquette bourguignonne, "Chambertin" sans mention de commune indique...',
          cards: [
            { id: 'a', emoji: '🏅', label: 'Un Grand Cru' },
            { id: 'b', emoji: '🥈', label: 'Un Premier Cru' },
            { id: 'c', emoji: '🏠', label: 'Un vin de village' },
            { id: 'd', emoji: '🍇', label: 'Un cépage' },
          ],
          correctId: 'a',
          explanation: 'En Bourgogne, les Grands Crus portent uniquement leur nom de parcelle sur l\'étiquette, sans mention de commune. "Chambertin" seul = Grand Cru. "Gevrey-Chambertin" = appellation village. "Gevrey-Chambertin 1er Cru" = Premier Cru.',
        },
        {
          type: 'label',
          id: 'bg_l2',
          instruction: 'Place chaque appellation dans le bon niveau de la pyramide.',
          mapKey: 'bourgogne_pyramide',
          items: [
            { number: 1, correctLabel: 'Grand Cru (ex: Chambertin)',        hint: '🏆 Niveau le plus élevé — parcelle unique' },
            { number: 2, correctLabel: 'Premier Cru (ex: Gevrey 1er Cru)',  hint: '🥈 2e niveau — parcelle identifiée dans une commune' },
            { number: 3, correctLabel: 'Village (ex: Gevrey-Chambertin)',   hint: '🏠 3e niveau — toute une commune' },
            { number: 4, correctLabel: 'Régional (ex: Bourgogne rouge)',    hint: '🗺️ Niveau de base — toute la région' },
          ],
          options: [
            'Grand Cru (ex: Chambertin)',
            'Premier Cru (ex: Gevrey 1er Cru)',
            'Village (ex: Gevrey-Chambertin)',
            'Régional (ex: Bourgogne rouge)',
            'AOC nationale',
            'Vin de table',
          ],
        },
        {
          type: 'qcm',
          id: 'bg_q3',
          question: 'Combien y a-t-il de Grands Crus en Bourgogne ?',
          choices: [
            { id: 'a', label: '10' },
            { id: 'b', label: '33' },
            { id: 'c', label: '61' },
            { id: 'd', label: '100+' },
          ],
          correctId: 'b',
          explanation: '33 Grands Crus en Bourgogne, principalement en Côte d\'Or (Côte de Nuits et Côte de Beaune). Par comparaison, Bordeaux a 5 Premiers Grands Crus Classés pour ses vins rouges.',
        },
        {
          type: 'sort',
          id: 'bg_so2',
          instruction: 'VRAI ou FAUX sur les appellations de Bourgogne ?',
          cards: [
            {
              id: 'a1',
              statement: '"Romanée-Conti" est un Grand Cru situé dans la commune de Vosne-Romanée.',
              isTrue: true,
              explanation: 'VRAI. La Romanée-Conti est le Grand Cru le plus célèbre et le plus cher du monde. Elle est dans la commune de Vosne-Romanée en Côte de Nuits.',
            },
            {
              id: 'a2',
              statement: 'Un "Premier Cru" bourguignon est supérieur à un "Grand Cru".',
              isTrue: false,
              explanation: 'FAUX. C\'est l\'inverse : Grand Cru > Premier Cru > Village > Régional. "Grand" signifie le niveau le plus élevé de la pyramide.',
            },
            {
              id: 'a3',
              statement: 'Le Chablis fait partie de la Bourgogne viticole.',
              isTrue: true,
              explanation: 'VRAI. Même si Chablis est géographiquement excentré (proche d\'Auxerre, loin de Dijon), il appartient bien à la Bourgogne viticole et utilise le Chardonnay comme partout en Bourgogne.',
            },
          ],
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 5 — Grandes maisons & grands noms
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bourg_maisons',
      title: 'Maisons & personnages',
      emoji: '🏰',
      activities: [
        {
          type: 'slide',
          id: 'bg_s7',
          emoji: '🏰',
          title: 'Les 3 grandes maisons à connaître',
          body: '1. MAISON LOUIS JADOT (fondée 1859)\nGrand négociant de Beaune. Travaille de très nombreuses appellations. Vignobles propres + négoce.\n\n2. MAISON JOSEPH DROUHIN (fondée 1880)\nFamille Drouhin depuis 4 générations. Finesse et élégance. Présente à Chablis et… en Oregon (USA) depuis 1987.\n\n3. BOUCHARD PÈRE & FILS (fondée 1731)\nUne des plus anciennes maisons de négoce. Basée au Château de Beaune. Patrimoine parcellaire exceptionnel.',
          highlight: '3 maisons basées à Beaune · 3 approches différentes · Toutes fondamentales',
          tip: 'Le "négoce" en Bourgogne = acheter des raisins ou du vin à des vignerons pour les élever et les commercialiser sous sa marque.',
        },
        {
          type: 'pair',
          id: 'bg_p2',
          instruction: 'Associe chaque maison à sa caractéristique principale.',
          pairs: [
            { id: 'mp1', left: 'Louis Jadot',         right: 'Grand négoce, Beaune, diversité' },
            { id: 'mp2', left: 'Joseph Drouhin',       right: 'Familiale, élégance, Oregon' },
            { id: 'mp3', left: 'Bouchard Père & Fils', right: 'Fondée 1731, Château de Beaune' },
          ],
        },
        {
          type: 'slide',
          id: 'bg_s8',
          emoji: '👑',
          title: 'Les grands noms de la Bourgogne',
          body: '👤 AUBERT DE VILLAINE\nCogérant du Domaine de la Romanée-Conti (DRC). Figure mythique de la Bourgogne, défenseur du terroir et des Climats UNESCO.\n\n👤 LALOU BIZE-LEROY\nCo-gérante du DRC pendant 20 ans, fondatrice du Domaine Leroy. Pionnière de la biodynamie en Bourgogne. Ses vins atteignent des prix stratosphériques.\n\n👤 ROBERT DROUHIN\nA pris les rênes de Joseph Drouhin en 1957. A développé le domaine et créé Domaine Drouhin Oregon en 1987 — visionnaire.\n\n👤 HENRI-FRÉDÉRIC ROCH\nFigure de Vosne-Romanée. A dirigé le DRC et créé Domaine Prieuré Roch.',
          highlight: 'DRC = Domaine de la Romanée-Conti — les vins les plus chers et les plus rares au monde',
          tip: 'Une bouteille de Romanée-Conti 2005 s\'est vendue à plus de 500 000 $ aux enchères.',
        },
        {
          type: 'spot',
          id: 'bg_sp3',
          question: 'Qui est associé au Domaine de la Romanée-Conti et à la biodynamie en Bourgogne ?',
          cards: [
            { id: 'a', emoji: '👤', label: 'Lalou Bize-Leroy' },
            { id: 'b', emoji: '🏰', label: 'Louis Jadot' },
            { id: 'c', emoji: '🌊', label: 'Robert Parker' },
            { id: 'd', emoji: '🍾', label: 'Michel Chapoutier' },
          ],
          correctId: 'a',
          explanation: 'Lalou Bize-Leroy a été co-gérante du Domaine de la Romanée-Conti et est une pionnière de la biodynamie. Son propre Domaine Leroy produit certains des vins les plus rares et chers de Bourgogne.',
        },
        {
          type: 'qcm',
          id: 'bg_q4',
          question: 'En quelle année Joseph Drouhin a-t-il créé Domaine Drouhin Oregon aux États-Unis ?',
          choices: [
            { id: 'a', label: '1957' },
            { id: 'b', label: '1973' },
            { id: 'c', label: '1987' },
            { id: 'd', label: '2001' },
          ],
          correctId: 'c',
          explanation: 'En 1987, Robert Drouhin a créé Domaine Drouhin Oregon dans la Willamette Valley — convaincu que le Pinot Noir y trouverait un terroir comparable à la Bourgogne. C\'était visionnaire : l\'Oregon est aujourd\'hui une référence mondiale pour le Pinot Noir.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 6 — Test final
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bourg_test_final',
      title: 'Test final',
      emoji: '🏆',
      activities: [
        {
          type: 'qcm',
          id: 'bg_q5',
          question: 'Quel sol unique donne au Chablis ses arômes minéraux et iodés ?',
          choices: [
            { id: 'a', label: 'Granit volcanique' },
            { id: 'b', label: 'Calcaire kimméridgien (fossiles d\'huîtres)' },
            { id: 'c', label: 'Argile rouge' },
            { id: 'd', label: 'Silex et craie' },
          ],
          correctId: 'b',
          explanation: 'Le sol kimméridgien de Chablis est un calcaire marin vieux de 150 millions d\'années, rempli de fossiles d\'huîtres (Exogyra virgula). C\'est ce sol unique qui donne au Chablis ses arômes iodés si caractéristiques.',
        },
        {
          type: 'sort',
          id: 'bg_so3',
          instruction: 'VRAI ou FAUX — Test final Bourgogne ?',
          cards: [
            {
              id: 'f1',
              statement: 'Le Pinot Noir est l\'unique cépage rouge autorisé dans les grandes appellations de Bourgogne.',
              isTrue: true,
              explanation: 'VRAI. En Côte d\'Or (Côte de Nuits et Côte de Beaune), seul le Pinot Noir est autorisé pour les vins rouges d\'appellation. Le Gamay est l\'apanage du Beaujolais.',
            },
            {
              id: 'f2',
              statement: 'La Romanée-Conti est un Premier Cru de la commune de Nuits-Saint-Georges.',
              isTrue: false,
              explanation: 'FAUX. La Romanée-Conti est un GRAND CRU (le niveau le plus élevé) situé dans la commune de VOSNE-ROMANÉE — pas Nuits-Saint-Georges.',
            },
            {
              id: 'f3',
              statement: 'Un négociant bourguignon achète des raisins ou du vin pour les élever et les vendre sous sa marque.',
              isTrue: true,
              explanation: 'VRAI. Le négoce est un pilier de la Bourgogne. Les grandes maisons comme Louis Jadot, Drouhin ou Bouchard achètent des raisins ou du vin en vrac, les élèvent dans leurs caves et les commercialisent.',
            },
            {
              id: 'f4',
              statement: 'Le Pouilly-Fuissé est produit dans la zone nord de la Bourgogne, proche de Paris.',
              isTrue: false,
              explanation: 'FAUX. Le Pouilly-Fuissé est dans le MÂCONNAIS, la zone la plus au SUD de la Bourgogne — pas au nord. La zone la plus au nord est Chablis, proche d\'Auxerre.',
            },
            {
              id: 'f5',
              statement: 'La Vente des Hospices de Beaune a lieu chaque année en novembre.',
              isTrue: true,
              explanation: 'VRAI. La Vente des Hospices de Beaune est aux enchères chaque troisième dimanche de novembre. C\'est l\'une des ventes aux enchères de charité les plus célèbres au monde — elle existe depuis 1859.',
            },
          ],
        },
        {
          type: 'qcm',
          id: 'bg_q6',
          question: 'Le Clos de Vougeot (51 ha) est un Grand Cru célèbre pour...',
          choices: [
            { id: 'a', label: 'Avoir un seul propriétaire depuis le XIIe siècle' },
            { id: 'b', label: 'Appartenir à plus de 80 propriétaires différents' },
            { id: 'c', label: 'Être le plus grand vignoble de France' },
            { id: 'd', label: 'Produire uniquement du Chardonnay' },
          ],
          correctId: 'b',
          explanation: 'Le Clos de Vougeot appartient à plus de 80 propriétaires différents — héritage direct de la Révolution française. C\'est un exemple parfait du morcellement bourguignon. Un même Grand Cru peut produire des vins très différents selon le vigneron.',
        },
      ],
    },
  ],
};
