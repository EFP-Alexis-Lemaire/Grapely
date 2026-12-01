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
          body: 'La Bourgogne se trouve dans le centre-est de la France, à environ 300 km au sud-est de Paris.\n\nC\'est une région allongée du nord au sud, entre Auxerre (nord) et Mâcon (sud). Elle longe la vallée de la Saône.\n\nCette position géographique est clé : elle est à la limite entre climat continental (hivers froids, étés chauds) et influences méditerranéennes qui remontent par le couloir rhodanien.\n\nChiffre qui parle : le vignoble bourguignon couvre environ 30 000 hectares — soit à peine 4 % du vignoble français — mais il concentre une part immense des vins les plus chers du monde. Petit en surface, géant en réputation.\n\nAnecdote de route : l\'autoroute A6, surnommée "autoroute du Soleil", relie Paris à Beaune en deux heures et demie. Les Parisiens y descendent chaque automne pour les vendanges et la Vente des Hospices. Si tu la prends un jour, arrête-toi à Beaune : les caves y sont partout.\n\nAu restaurant : une Bourgogne au nord (Chablis) sera vive et tendue, au sud (Mâconnais) ronde et solaire. Entre les deux, la Côte d\'Or joue la précision. Demande au sommelier "plutôt nord ou plutôt sud ?" pour orienter ton choix.',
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
          explanation: 'La Bourgogne est dans le centre-est de la France. Elle s\'étend de Chablis (au nord, proche de Paris, à 170 km) jusqu\'à Mâcon (au sud). Dijon en est la capitale administrative, Beaune la capitale des vins avec ses Hospices et ses grandes maisons.',
        },
        {
          type: 'slide',
          id: 'bg_s2',
          emoji: '📍',
          title: 'Les 5 grandes zones de Bourgogne',
          body: 'Du nord au sud :\n\n1. CHABLIS — au nord-ouest, blanc sec et minéral\n2. CÔTE DE NUITS — au nord de Dijon, grands rouges\n3. CÔTE DE BEAUNE — sud de Dijon, rouges ET blancs\n4. CÔTE CHALONNAISE — entre Beaune et Mâcon\n5. MÂCONNAIS — au sud, Chardonnay généreux\n\nLa Côte d\'Or (Côte de Nuits + Côte de Beaune) n\'est qu\'un mince ruban de 60 km de long sur 2 à 3 km de large, exposé plein est. C\'est là que se concentrent presque tous les Grands Crus.\n\nPiège au magasin : "Bourgogne" tout court (appellation régionale) peut venir de n\'importe où en Bourgogne ; "Côte de Nuits-Villages" ou "Mâcon-Villages" resserre déjà l\'origine. Plus le nom est précis, plus le terroir est typé — et plus le prix grimpe.\n\nAccords pour t\'y retrouver : Chablis avec des huîtres, Côte de Nuits avec un bœuf bourguignon, Meursault (Côte de Beaune) avec une volaille à la crème, Mâcon avec un poulet rôti du dimanche.',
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
          explanation: 'La Côte de Nuits (au nord de Dijon) produit les plus grands vins rouges de Bourgogne : Gevrey-Chambertin, Vosne-Romanée, Chambolle-Musigny, Nuits-Saint-Georges. Vingt-quatre des trente-trois Grands Crus bourguignons y sont regroupés sur quelques kilomètres.',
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
          explanation: 'Dijon est la capitale régionale de la Bourgogne. Beaune est la "capitale des vins" — c\'est là que se trouvent la plupart des grandes maisons de négoce (Louis Jadot, Bouchard Père & Fils, Joseph Drouhin) et les Hospices de Beaune. Si tu visites : Dijon pour les musées et la moutarde, Beaune pour les caves et les Hospices.',
        },
        {
          type: 'slide',
          id: 'bg_s2b',
          emoji: '🍾',
          title: 'Tes bouteilles repères : nord contre sud',
          body: 'ACCESSIBLE — Mâcon-Villages, Louis Jadot (une douzaine d\'euros, partout en supermarché et chez les cavistes). Chardonnay rond, notes de pêche et d\'agrumes : le sud de la Bourgogne, solaire et aimable. Avec un poulet rôti, tu ne peux pas te tromper.\n\nPRESTIGE — Meursault, Bouchard Père & Fils (compter 60-100 €). Le même cépage, mais en Côte de Beaune : beurre, noisette, texture crémeuse, finale longue. En comparant les deux, tu goûtes 200 km d\'écart nord-sud dans le même verre.\n\nCe qu\'elles t\'apprennent : la Bourgogne n\'est pas un vin, c\'est un gradient climatique. Retiens "tendu au nord, rond au sud".',
          highlight: 'Mâcon au sud, Meursault au centre : deux Chardonnay, deux mondes.',
          tip: 'Sers le Mâcon à 10 °C, le Meursault à 12-13 °C pour révéler le gras.',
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
          body: 'Le vignoble bourguignon a été façonné par trois grandes forces :\n\nLES MOINES (VIIe-XVe s.)\nLes cisterciens de Cîteaux (fondée en 1098) observaient minutieusement chaque parcelle, goûtaient la terre. Ils ont défini les premiers "climats", dont le Clos de Vougeot planté dès le XIIe siècle.\n\nLES DUCS DE BOURGOGNE (XIVe-XVe s.)\nPhilippe le Hardi publie en 1395 une ordonnance qui bannit le Gamay de ses terres autour de Dijon au profit du Pinot Noir, jugé plus noble. Les vins bourguignons irriguent alors toute l\'Europe via les foires et les tables ducales.\n\nLA RÉVOLUTION (1789)\nLes vignes des monastères, devenues biens nationaux, ont été confisquées et revendues en petites parcelles — d\'où le morcellement unique de la Bourgogne.\n\nChiffre à placer : le Clos de Vougeot, créé par les moines, fait une cinquantaine d\'hectares entourés d\'un mur ; il compte aujourd\'hui plus de 80 propriétaires. Un seul mur, des dizaines de vins différents.',
          highlight: 'Les Ducs ont dit : "Le Pinot Noir seulement — pas de Gamay !"',
          tip: 'Cette redistribution explique pourquoi une même appellation peut appartenir à des dizaines de propriétaires différents.',
        },
        {
          type: 'slide',
          id: 'bg_s4',
          emoji: '🏛️',
          title: 'Les Climats — patrimoine UNESCO',
          body: 'En Bourgogne, un "climat" est une parcelle précisément délimitée avec un nom propre.\n\nChaque climat a un microterroir unique : sol différent, exposition différente, résultat différent.\n\nIl y en a plus de 1 200 en Côte d\'Or !\n\nEn 2015, les Climats de Bourgogne ont été inscrits au patrimoine mondial de l\'UNESCO — au même titre que la cathédrale Notre-Dame.\n\nPour te représenter : certains climats font quelques centaines de mètres carrés seulement. La Romanée-Conti fait environ 1,8 hectare — soit deux terrains de football — et produit à peine quelques milliers de bouteilles par an, d\'où des prix à plusieurs milliers d\'euros la bouteille.\n\nPiège au restaurant : deux vins du même village mais de climats différents (par exemple Gevrey-Chambertin "Cazetiers" contre un Gevrey village) n\'ont ni le même prix ni le même potentiel. Le nom du climat, en petits caractères, justifie souvent le supplément.',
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
              explanation: 'VRAI. Les moines observaient chaque parcelle avec une précision scientifique pour l\'époque : goût de la terre, drainage, exposition... Le Clos de Vougeot, fondé au XIIe siècle, en est le monument vivant. C\'est l\'origine du concept de terroir.',
            },
            {
              id: 'h2',
              statement: 'Les Ducs de Bourgogne ont imposé le Chardonnay au détriment du Pinot Gris.',
              isTrue: false,
              explanation: 'FAUX. Les Ducs ont imposé le PINOT NOIR pour les rouges et banni le Gamay (jugé "déloyal" car trop productif) par l\'ordonnance de 1395. Le Chardonnay pour les blancs était déjà bien implanté et n\'était pas concerné.',
            },
            {
              id: 'h3',
              statement: 'La Révolution française a contribué au morcellement du vignoble bourguignon.',
              isTrue: true,
              explanation: 'VRAI. Les vignes appartenant aux monastères ont été confisquées et vendues par petites parcelles à de nombreux propriétaires différents. C\'est pourquoi on peut avoir des dizaines de producteurs sur une seule appellation comme le Clos de Vougeot.',
            },
            {
              id: 'h4',
              statement: 'Les Climats de Bourgogne sont inscrits au patrimoine de l\'UNESCO depuis 1990.',
              isTrue: false,
              explanation: 'FAUX. L\'inscription UNESCO date de 2015. C\'est une reconnaissance récente de l\'importance culturelle et historique de ce système de parcelles nommées unique au monde, après des années de candidature portée par Aubert de Villaine notamment.',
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
          explanation: 'Un "climat" est le terme bourguignon pour désigner une parcelle de vigne délimitée par ses caractéristiques naturelles propres. Il y en a plus de 1 200 en Côte d\'Or, chacun avec son nom historique. Le "terroir" est le concept général, le "climat" son découpage bourguignon.',
        },
        {
          type: 'slide',
          id: 'bg_s4b',
          emoji: '🏰',
          title: 'Tes bouteilles repères : boire l\'histoire',
          body: 'ACCESSIBLE — Bourgogne Aligoté, Joseph Drouhin (une douzaine d\'euros). Le cépage blanc historique des moines et des vignerons, vif et citronné : la base du Kir (avec de la crème de cassis de Dijon, comme l\'avait popularisé le chanoine Kir, maire de Dijon). Avec du jambon persillé, c\'est l\'apéro bourguignon authentique.\n\nPRESTIGE — Clos de Vougeot Grand Cru, Château de la Tour (compter 100-160 €). Le clos des moines de Cîteaux : cerise noire, sous-bois, grande structure. Tu bois littéralement neuf siècles d\'histoire monastique.\n\nCe qu\'elles t\'apprennent : l\'Aligoté pour le quotidien d\'hier et d\'aujourd\'hui, le Clos de Vougeot pour le temps long des moines.',
          highlight: 'Du Kir des bistrots au clos des moines : deux histoires de Bourgogne.',
          tip: 'Au restaurant, un Bourgogne Aligoté bien frais est souvent le meilleur rapport qualité-prix de la carte.',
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
          body: 'PINOT NOIR\nCépage rouge unique en Bourgogne (hors Beaujolais). Fin, délicat, arômes de cerise, rose, sous-bois. Tanins soyeux. Très sensible au terroir : c\'est lui qui "parle" le mieux des climats.\n\nCHARDONNAY\nCépage blanc dominant. Du Chablis tendu et minéral au Meursault beurré et opulent — tout dépend du lieu.\n\nALIGOTÉ\nCépage blanc secondaire, moins noble. Vif et acide. Base du Kir (vin + crème de cassis). Cherche la mention "Bouzeron", le seul village qui lui est entièrement dédié.\n\nAnecdote : le Pinot Noir est génétiquement instable — il mute facilement, d\'où ses cousins Pinot Gris et Pinot Blanc. Les Bourguignons disent qu\'il est "capricieux" : peau fine, sensible à la pourriture, il exige des rendements faibles. C\'est pour cela qu\'un grand Pinot coûte cher : il pardonne peu.\n\nAccords concrets : Pinot de Nuits avec un bœuf bourguignon ou un pigeon ; Chablis avec des huîtres ; Meursault avec un homard ou une volaille à la crème ; Aligoté avec du jambon persillé ou des escargots.',
          highlight: 'Pinot Noir = rouge bourguignon · Chardonnay = blanc bourguignon',
          tip: 'Le Gamay (cépage du Beaujolais) a été banni des terres ducales autour de Dijon par Philippe le Hardi en 1395.',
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
          explanation: 'Chablis pousse sur des sols kimméridgiens (calcaire marin vieux d\'environ 150 millions d\'années, riche en fossiles d\'huîtres) dans un climat frais → vin tendu, minéral, iodé, souvent élevé en cuve. Meursault est en Côte de Beaune, climat plus doux, sols argilo-calcaires → vin plus gras, beurré, souvent élevé en fût. Même cépage, terroirs opposés : c\'est la démonstration reine du terroir.',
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
          explanation: 'Le Pinot Noir bourguignon est caractérisé par ses arômes de cerise, fraise, rose et violette quand il est jeune. En vieillissant, il développe des notes de sous-bois, de truffe et de cuir — c\'est sa complexité légendaire. Le Gamay donne plutôt banane et bonbon (surtout en primeur), l\'Aligoté citron et pomme verte.',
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
        {
          type: 'slide',
          id: 'bg_s5b',
          emoji: '🍷',
          title: 'Tes bouteilles repères : les deux rois',
          body: 'ACCESSIBLE ROUGE — Bourgogne Pinot Noir, Louis Jadot (15-25 €). Cerise, fraîcheur, tanins fins : le Pinot sans jargon. Avec un poulet aux champignons, tu valides l\'accord bourguignon de base.\n\nACCESSIBLE BLANC — Chablis, La Chablisienne (15-25 €). Citron, iode, tension : le Chardonnay du nord, élevé en cuve. Avec des huîtres, c\'est le manuel qui prend vie.\n\nPRESTIGE — Meursault, Domaine Leflaive ou Bouchard Père & Fils (compter 80-150 €). Beurre, noisette, grande longueur : le Chardonnay du sud de la Côte, partiellement élevé en fût. Goûté à côté du Chablis, il enseigne à ton palais la différence entre tension et opulence.\n\nCe qu\'elles t\'apprennent : un rouge pour la finesse, deux blancs pour le contraste nord-sud.',
          highlight: 'Un Pinot, deux Chardonnay : le triangle d\'or du débutant.',
          tip: 'Ne sers jamais le Meursault trop froid (12-13 °C) : le froid masque son gras.',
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
          body: 'La Bourgogne a 4 niveaux de qualité, du plus large au plus précis :\n\n4. BOURGOGNE RÉGIONAL\nToute la région. Ex : "Bourgogne rouge", "Bourgogne Aligoté"\n\n3. VILLAGE / COMMUNAL\nUne commune. Ex : "Gevrey-Chambertin", "Meursault"\n\n2. PREMIER CRU (1er Cru)\nUne parcelle identifiée dans une commune. Ex : "Gevrey-Chambertin 1er Cru Cazetiers"\n\n1. GRAND CRU\nLes meilleures parcelles. Nom propre seul. Ex : "Chambertin", "Montrachet"\n\nChiffres clés : sur environ 30 000 hectares, les Grands Crus ne représentent qu\'à peine 2 % des volumes, les Premiers Crus environ 10 %. D\'où leur prix : rareté réelle, pas marketing.\n\nPiège d\'étiquette à connaître : "Gevrey-Chambertin" = village ; "Gevrey-Chambertin 1er Cru" = premier cru ; "Chambertin" seul = grand cru, sans le nom du village. Au restaurant, vérifie toujours si "1er Cru" ou "Grand Cru" figure après le nom — c\'est ce mot qui justifie un prix double ou triple.\n\nRepère prix : un Bourgogne régional se trouve autour d\'une quinzaine d\'euros, un village sérieux entre 30 et 60 €, un Premier Cru entre 60 et 120 €, un Grand Cru à plusieurs centaines d\'euros. Si un "Grand Cru" est affiché à 20 €, doute : ce n\'en est pas un.',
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
          explanation: 'En Bourgogne, les Grands Crus portent uniquement leur nom de parcelle sur l\'étiquette, sans mention de commune. "Chambertin" seul = Grand Cru. "Gevrey-Chambertin" = appellation village. "Gevrey-Chambertin 1er Cru" = Premier Cru. C\'est la règle la plus rentable à connaître avant d\'acheter.',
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
          explanation: '33 Grands Crus en Bourgogne, principalement en Côte d\'Or (Côte de Nuits et Côte de Beaune), plus 7 à Chablis. Par comparaison, Bordeaux a 5 Premiers Grands Crus Classés pour ses vins rouges en 1855 — deux systèmes de classement totalement différents. Retiens : Bordeaux classe des châteaux, la Bourgogne classe des parcelles.',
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
              explanation: 'VRAI. La Romanée-Conti est le Grand Cru le plus célèbre et le plus cher du monde (environ 1,8 hectare, monopole du Domaine de la Romanée-Conti). Elle est dans la commune de Vosne-Romanée en Côte de Nuits. Une bouteille récente s\'échange à plusieurs milliers d\'euros, les anciennes aux enchères bien davantage.',
            },
            {
              id: 'a2',
              statement: 'Un "Premier Cru" bourguignon est supérieur à un "Grand Cru".',
              isTrue: false,
              explanation: 'FAUX. C\'est l\'inverse : Grand Cru > Premier Cru > Village > Régional. "Grand" signifie le niveau le plus élevé de la pyramide. En chiffres : à peine 2 % des volumes pour les Grands Crus.',
            },
            {
              id: 'a3',
              statement: 'Le Chablis fait partie de la Bourgogne viticole.',
              isTrue: true,
              explanation: 'VRAI. Même si Chablis est géographiquement excentré (proche d\'Auxerre, à 170 km de Beaune), il appartient bien à la Bourgogne viticole et utilise le Chardonnay. Ses 7 Grands Crus (Blanchot, Bougros, Les Clos, Grenouilles, Preuses, Valmur, Vaudésir) comptent dans les 33.',
            },
          ],
        },
        {
          type: 'slide',
          id: 'bg_s6b',
          emoji: '🏆',
          title: 'Tes bouteilles repères : monter la pyramide',
          body: 'ACCESSIBLE — Bourgogne rouge "Laforêt", Joseph Drouhin (15-25 €). L\'appellation régionale bien faite : fruit, fraîcheur, digestibilité. Avec une terrine ou des pâtes, tu comprends le bas de la pyramide — sain et joyeux.\n\nPRESTIGE — Gevrey-Chambertin village, Bouchard Père & Fils (compter 50-90 €). Un cran au-dessus : cerise noire, épices, trame plus dense. Puis, un jour, un Gevrey 1er Cru (80-150 €) : tu sentiras le gain de précision et de longueur.\n\nCe qu\'elles t\'apprennent : la pyramide n\'est pas théorique, elle se goûte étage par étage. Ne saute jamais d\'étage sans avoir goûté le précédent.\n\nPiège à éviter : un village d\'un grand producteur bat souvent un Premier Cru d\'un producteur moyen. Le nom du domaine compte autant que l\'étage.',
          highlight: 'Régional, village, 1er Cru : goûte les marches une par une.',
          tip: 'Compare les millésimes récents entre eux : ne mélange pas les années quand tu compares deux étages.',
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
          body: '1. MAISON LOUIS JADOT (fondée 1859, Beaune)\nGrand négociant-éleveur. Vignobles propres + achats de raisins : elle couvre des dizaines d\'appellations, du Bourgogne simple aux Grands Crus. Repère visuel : l\'étiquette crème à tête de Bacchus.\n\n2. MAISON JOSEPH DROUHIN (fondée 1880, Beaune)\nFamille Drouhin depuis quatre générations. Style finesse et élégance, forte présence à Chablis et… en Oregon (USA) depuis la fin des années 1980.\n\n3. BOUCHARD PÈRE & FILS (fondée 1731, Beaune)\nUne des plus anciennes maisons de négoce, installée au Château de Beaune. Patrimoine parcellaire exceptionnel, dont le fameux Beaune Grèves "Vigne de l\'Enfant Jésus".\n\nLe "négoce" en Bourgogne = acheter des raisins ou du vin à des vignerons pour les élever et les commercialiser sous sa marque. Avec le morcellement, c\'est le seul moyen de proposer toutes les appellations.\n\nConseil d\'achat : débutant, vise les appellations villages de ces trois maisons (30-60 €) : qualité régulière, disponibilité large, style lisible. C\'est la valeur sûre des cartes de restaurant.',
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
          body: 'AUBERT DE VILLAINE\nCogérant du Domaine de la Romanée-Conti (DRC). Figure mythique, défenseur du terroir et artisan de l\'inscription des Climats à l\'UNESCO.\n\nLALOU BIZE-LEROY\nCo-gérante du DRC pendant près de vingt ans, fondatrice du Domaine Leroy. Pionnière de la biodynamie en Bourgogne. Ses vins atteignent des prix à plusieurs milliers d\'euros la bouteille.\n\nROBERT DROUHIN\nA pris les rênes de Joseph Drouhin au milieu du XXe siècle. A développé le domaine et créé Domaine Drouhin Oregon dans la Willamette Valley — visionnaire, convaincu que le Pinot Noir y trouverait un second terroir.\n\nDOMAINE LEFLAIVE (Puligny-Montrachet)\nRéférence absolue du Chardonnay avec Anne-Claude Leflaive, pionnière de la biodynamie : des blancs d\'une pureté légendaire, qui se négocient à plusieurs centaines d\'euros.\n\nDRC = Domaine de la Romanée-Conti — les vins les plus chers et les plus rares au monde. Une bouteille ancienne y a été adjugée plus de 500 000 $ aux enchères : le sommet absolu.',
          highlight: 'DRC = Domaine de la Romanée-Conti — les vins les plus chers et les plus rares au monde',
          tip: 'Une bouteille ancienne de Romanée-Conti a été adjugée plus de 500 000 $ aux enchères : record mondial.',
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
          explanation: 'Lalou Bize-Leroy a été co-gérante du Domaine de la Romanée-Conti et est une pionnière de la biodynamie. Son propre Domaine Leroy produit certains des vins les plus rares et chers de Bourgogne. Robert Parker est un critique américain, Michel Chapoutier une figure du Rhône : deux intrus volontaires pour t\'entraîner.',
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
          explanation: 'À la fin des années 1980, Robert Drouhin a créé Domaine Drouhin Oregon dans la Willamette Valley — convaincu que le Pinot Noir y trouverait un terroir comparable à la Bourgogne. C\'était visionnaire : l\'Oregon est aujourd\'hui une référence mondiale pour le Pinot Noir. À table, un Drouhin Oregon (40-60 €) face à un Bourgogne village : même cépage, deux continents.',
        },
        {
          type: 'slide',
          id: 'bg_s8b',
          emoji: '🏰',
          title: 'Tes bouteilles repères : les maisons en verres',
          body: 'ACCESSIBLE — Beaujolais-Villages, Louis Jadot (une dizaine d\'euros). Le négoce à son meilleur : Gamay croquant, facile, festif. Avec une planche de charcuterie, tu comprends pourquoi Jadot vend dans le monde entier.\n\nACCESSIBLE BIS — Bourgogne Chardonnay, Bouchard Père & Fils (15-25 €). La carte de visite de la plus ancienne maison : propre, précis, fidèle.\n\nPRESTIGE — Domaine Drouhin Oregon Pinot Noir (compter 40-70 €) ou Beaune Grèves "Vigne de l\'Enfant Jésus", Bouchard Père & Fils (80-120 €). Le premier t\'apprend l\'exil du Pinot en Oregon, le second la mémoire d\'une parcelle de Beaune exploitée depuis des siècles.\n\nCe qu\'elles t\'apprennent : le style de chaque maison vaut signature — Jadot la diversité, Drouhin l\'élégance, Bouchard la profondeur historique.\n\nAccord : Beaujolais avec charcuterie, Oregon avec un saumon rôti, Enfant Jésus avec une pintade aux cèpes.',
          highlight: 'Trois maisons, trois signatures : goûte la différence.',
          tip: 'Repère les étiquettes : Bacchus pour Jadot, sceau familial pour Drouhin, Château de Beaune pour Bouchard.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 6 — En pratique : servir, accorder, partager
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bourgogne_en_pratique',
      title: 'En pratique',
      emoji: '🍽️',
      activities: [
        {
          type: 'slide',
          id: 'bg_pr_s1',
          emoji: '🍽️',
          title: 'À table avec la Bourgogne',
          body: 'La Bourgogne se boit dans l\'ordre : du nord au sud, du blanc au rouge, du simple au grand.\n\nCommence par un Chablis à 10-12 °C sur des huîtres ou un fromage de chèvre. Puis un Mâcon-Villages à 12 °C, un Bourgogne Pinot Noir à 15-16 °C sur une volaille aux champignons, et pour finir un Gevrey-Chambertin à 16-18 °C sur un boeuf bourguignon.\n\nLe secret bourguignon : le verre. Un Pinot Noir aime les verres large et peu remplis — un tiers du verre, pas plus. Tu sentiras le fruit avant le bois.',
          highlight: 'Chablis 10-12 °C · Pinot Noir 15-16 °C · Grand Cru 16-18 °C',
          tip: 'Sers le Pinot dans un grand verre, à peine rempli, et carafe 20 minutes.',
        },
        {
          type: 'qcm',
          id: 'bg_pr_q1',
          question: 'Tu ouvres un Pinot Noir de Bourgogne jeune. Quelle est la meilleure option ?',
          choices: [
            { id: 'a', label: 'Le servir à 15-16 °C après 20 min de carafe' },
            { id: 'b', label: 'Le servir glacé, à 6 °C' },
            { id: 'c', label: 'Le faire chauffer doucement à 30 °C' },
            { id: 'd', label: 'Le garder fermé jusqu\'au lendemain' },
          ],
          correctId: 'a',
          explanation: 'Le Pinot Noir est un cépage délicat : à 15-16 °C, ses arômes de cerise et de sous-bois s\'expriment sans que l\'alcool prenne le dessus. Vingt minutes de carafe assouplissent les tanins. Trop froid, il n\'a plus de nez ; trop chaud, il paraît confit.',
        },
        {
          type: 'spot',
          id: 'bg_pr_sp1',
          question: 'Quel plat met un Chablis en valeur ?',
          cards: [
            { id: 'a', emoji: '🦪', label: 'Des huîtres ou un fromage de chèvre' },
            { id: 'b', emoji: '🍰', label: 'Un gâteau au chocolat' },
            { id: 'c', emoji: '🥩', label: 'Un boeuf bourguignon' },
            { id: 'd', emoji: '🌶️', label: 'Un curry très épicé' },
          ],
          correctId: 'a',
          explanation: 'Le Chablis est tranchant, iodé, minéral : il taille dans le gras des huîtres et répond au chèvre par l\'acidité. Un plat sucré ou épicé l\'écrase, et le boeuf bourguignon appelle plutôt un Pinot Noir.',
        },
        {
          type: 'slide',
          id: 'bg_pr_sb',
          emoji: '🍷',
          title: 'Ta cave bourguignonne idéale',
          body: 'Construis cette cave en cinq bouteilles : un Bourgogne Aligoté Joseph Drouhin (une douzaine d\'euros) pour l\'apéro, un Mâcon-Villages Louis Jadot (une douzaine d\'euros) pour le sud solaire, un Chablis La Chablisienne (15-25 €) pour le nord tendu, un Bourgogne Pinot Noir Louis Jadot ou "Laforêt" Joseph Drouhin (15-25 €) pour le fruit rouge, et pour les grandes occasions un Gevrey-Chambertin ou un Meursault Bouchard Père & Fils (60-100 €).\n\nOuvre-les dans l\'ordre nord-sud, blanc puis rouge, prix croissant : ta langue retiendra la Bourgogne mieux que n\'importe quelle fiche.',
          highlight: 'Cinq bouteilles, tout le cours : nord, sud, blanc, rouge, prestige.',
          tip: 'Garde ce module sous la main au restaurant : pyramide + maisons = zéro faute.',
        },
      ],
    },
  ],
};
