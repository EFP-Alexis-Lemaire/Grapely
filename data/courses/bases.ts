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
          body: 'Le vin, c\'est du jus de raisin fermenté.\n\nDes levures naturelles transforment le sucre du raisin en alcool. C\'est tout. Pas de magie — juste de la chimie et du temps.\n\nPetite vertige historique : les plus anciennes traces de vinification viennent de Géorgie, il y a plus de 8 000 ans, dans de grandes jarres enterrées appelées qvevri. Les Géorgiens y font encore du vin aujourd\'hui, exactement comme leurs ancêtres. Quand tu ouvres une bouteille, tu répètes donc un geste vieux de huit millénaires.\n\nChiffre à retenir : il faut environ 1,2 kg de raisin pour une bouteille de 75 cl. Un pied de vigne produit en général de quoi remplir 2 à 4 bouteilles par an — d\'où le prix des grands vins issus de vieilles vignes peu productives.\n\nPiège à éviter au magasin : "vin sans sulfites" ne veut pas dire "vin sans fermentation". Tout vin contient des sulfites naturels produits par les levures ; la mention "sans sulfites ajoutés" signifie simplement qu\'on n\'en a pas rajouté.',
          highlight: 'Sucre + levures → alcool + CO₂',
          tip: 'L\'humanité fait du vin depuis plus de 8 000 ans : la Géorgie et ses qvevri en sont le berceau attesté.',
        },
        {
          type: 'slide',
          id: 'b_s2',
          emoji: '🗺️',
          title: 'La ceinture du vin',
          body: 'La vigne pousse entre 30° et 50° de latitude, au nord comme au sud.\n\nTrop chaud → raisins trop sucrés, vins lourds.\nTrop froid → raisins pas mûrs, vins acides.\n\nLa zone idéale s\'appelle la "ceinture viticole".\n\nConcrètement : Bordeaux est à 45° nord, comme le Piémont italien et l\'Oregon américain. Le Chili, l\'Afrique du Sud et l\'Australie occupent la ceinture miroir dans l\'hémisphère sud.\n\nLe saviez-tu ? Avec le réchauffement, la ceinture bouge : l\'Angleterre produit aujourd\'hui d\'excellents vins effervescents (Nyetimber, Chapel Down) et la Suède plante ses premières vignes. À l\'inverse, certaines plaines d\'Algérie ou d\'Australie deviennent trop chaudes pour la vigne.\n\nAu restaurant : si tu ne sais pas quoi choisir, regarde la latitude du vin. Un rouge du sud (Languedoc, Sicile, Mendoza) sera en général plus rond et alcoolisé ; un rouge du nord (Bourgogne, Loire, Oregon) plus frais et léger. C\'est ta boussole d\'urgence.',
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
          explanation: 'La fermentation est l\'étape clé : des levures (micro-organismes naturels) transforment le sucre du raisin en alcool et en CO₂. Elle dure en général une à trois semaines en cuve. Retiens l\'ordre : vendange → pressurage ou foulage → fermentation → élevage → mise en bouteille. Au restaurant, quand un serveur te fait goûter un vin qui "perle" légèrement alors qu\'il devrait être tranquille, c\'est souvent une fermentation mal terminée : signale-le poliment.',
          hint: 'Pense à ce qui "bouillonne" dans la cuve.',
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
          explanation: 'La fermentation, c\'est quand le jus de raisin "bouillonne" dans la cuve : les levures mangent le sucre et produisent de l\'alcool et du CO₂. Les autres étapes existent vraiment (taille en hiver, vendanges fin d\'été, mise en bouteille au printemps), mais elles ne transforment pas le sucre en alcool.',
        },
        {
          type: 'slide',
          id: 'b_s1b',
          emoji: '🍾',
          title: 'Tes bouteilles repères : goûter la fermentation',
          body: 'ACCESSIBLE — Mâcon-Villages, Louis Jadot (une douzaine d\'euros, en supermarché ou chez le caviste). Un Chardonnay simple, franc, sans élevage bois : tu goûtes le raisin et la fermentation à l\'état pur. Parfait avec des huîtres chaudes ou un poulet rôti du dimanche.\n\nPRESTIGE — Pouilly-Fuissé, Bouchard Père & Fils (compter 30-50 €). Le même cépage, mais issu de coteaux calcaires et élevé avec soin : plus de gras, plus de longueur. En les comparant, ton palais comprend ce que l\'origine et l\'élevage changent, à cépage égal.\n\nCe qu\'elles t\'apprennent : la différence entre un vin "technique" et un vin "de lieu". Garde cette comparaison en tête pour tout le cours.',
          highlight: 'Un même cépage, deux niveaux : compare pour apprendre.',
          tip: 'Sers les deux à la même température (10-12 °C) pour une comparaison honnête.',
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
          body: 'Tous les raisins ont un jus presque incolore. La couleur du vin vient de la PEAU du raisin, pas du jus.\n\nVin rouge → raisins noirs, jus fermenté avec les peaux\nVin blanc → raisins blancs (ou noirs sans les peaux)\nVin rosé → raisins noirs, contact court avec les peaux\n\nAnecdote vraie : en Champagne, le "Blanc de Noirs" est un vin blanc issu de Pinot Noir et de Pinot Meunier, deux raisins noirs. Pressés vite et délicatement, ils donnent un jus clair. La preuve vivante que la couleur n\'est qu\'une question de contact avec les peaux.\n\nChiffre utile : une macération de rosé dure quelques heures (2 à 12 h en général) ; celle d\'un grand rouge de garde, plusieurs semaines. D\'où la différence d\'intensité.\n\nPiège classique au restaurant : le seul rosé français légalement issu d\'un mélange de rouge et de blanc est le Champagne rosé. Si un serveur te dit qu\'un Côtes de Provence est "un mélange de rouge et de blanc", c\'est faux — c\'est une macération courte.\n\nAccord concret : rosé de pressurage pâle (Provence) avec une salade niçoise ou des sushis ; rouge léger servi un peu frais (Beaujolais) avec de la charcuterie.',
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
              explanation: 'FAUX (sauf en Champagne !). Le rosé est fait avec des raisins noirs dont les peaux ont été en contact avec le jus pendant seulement quelques heures. Le Champagne rosé est la seule appellation française où l\'assemblage de rouge et de blanc est autorisé.',
            },
            {
              id: 'c2',
              statement: 'On peut faire du vin blanc avec des raisins noirs.',
              isTrue: true,
              explanation: 'VRAI ! Le jus d\'un raisin noir est presque incolore. Si on enlève les peaux rapidement, on obtient un vin blanc. C\'est le cas du Champagne Blanc de Noirs, souvent plus vineux et apte à la garde qu\'un Blanc de Blancs.',
            },
            {
              id: 'c3',
              statement: 'La couleur rouge d\'un vin vient de pigments ajoutés.',
              isTrue: false,
              explanation: 'FAUX. La couleur vient naturellement des anthocyanes, des pigments présents dans la peau du raisin. Aucun colorant n\'est ajouté dans un vin de qualité — ce serait une fraude punie par la loi.',
            },
            {
              id: 'c4',
              statement: 'Plus un vin rouge vieillit, plus il devient clair.',
              isTrue: true,
              explanation: 'VRAI ! Avec l\'âge, les pigments se déposent au fond de la bouteille (c\'est le sédiment) et le vin passe du violet au rouge brique, voire au brun. Au restaurant, un liseré orangé sur le bord du verre est donc le signe d\'un vin évolué — ne le confonds pas avec un défaut.',
            },
            {
              id: 'c5',
              statement: 'Les bulles d\'un Champagne sont dues au raisin pétillant.',
              isTrue: false,
              explanation: 'FAUX. Les bulles du Champagne sont créées par une seconde fermentation en bouteille. On ajoute du sucre et des levures après la mise en bouteille : le CO₂, prisonnier, devient la bulle. C\'est la méthode dite champenoise ou traditionnelle.',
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
          explanation: 'La peau contient les anthocyanes, les pigments naturels responsables de la couleur rouge. C\'est pourquoi plus les peaux restent en contact longtemps avec le jus (la macération), plus le vin est foncé. Les pépins apportent des tanins, la rafle (la grappe) de l\'amertume : on les gère séparément.',
        },
        {
          type: 'slide',
          id: 'b_s3b',
          emoji: '🌸',
          title: 'Tes bouteilles repères : rosé et blanc de noirs',
          body: 'ACCESSIBLE — Côtes de Provence rosé, Maison Fortant ou Cellier des Dauphins (compter une dizaine d\'euros). Robe pâle, nez d\'agrumes : le style "pressurage direct" à l\'état pur. Sers-le à 8-10 °C avec une salade de tomates ou un taboulé.\n\nPRESTIGE — Champagne Billecart-Salmon Brut Rosé (compter 60-90 €). Issu en partie d\'assemblage de vin rouge champenois : texture plus vineuse, finale longue. Tu comprends d\'un coup pourquoi le Champagne est l\'exception qui confirme la règle.\n\nCe qu\'elles t\'apprennent : la différence entre un rosé de soif et un rosé de gastronomie.',
          highlight: 'Deux rosés, deux méthodes, deux usages.',
          tip: 'Au magasin, cherche la mention "pressurage direct" pour un rosé fin, "saignée" pour un rosé plus coloré et vineux.',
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
          body: 'Un cépage, c\'est une variété de raisin. Comme il existe des centaines de variétés de pommes (Golden, Granny Smith...), il existe des milliers de cépages.\n\nChaque cépage donne des arômes, une acidité, un corps différents. C\'est l\'ADN du vin.\n\nPour être précis : on recense plus de 10 000 variétés de vigne dans le monde, mais seules quelques centaines sont vraiment utilisées pour faire du vin. La France en cultive environ 200, dont une vingtainezaine couvrent l\'essentiel des volumes.\n\nAnecdote : le Chardonnay est né d\'un croisement naturel entre le Pinot Noir et le Gouais blanc, un cépage modeste du Moyen Âge. Un "noble" issu d\'un mariage improbable — comme quoi le terroir fait des miracles.\n\nPiège au magasin : "Chardonnay" écrit en grand sur un vin du Nouveau Monde (Australie, Chili) t\'indique le cépage ; en France, le même vin s\'appellera "Chablis" ou "Bourgogne blanc". Ne cherche pas le cépage sur un vin français, cherche le lieu.',
          highlight: '10 000+ variétés de vigne dans le monde, quelques centaines vraiment vinifiées.',
          tip: 'En France, les cépages ne figurent souvent pas sur l\'étiquette — contrairement au Nouveau Monde.',
        },
        {
          type: 'slide',
          id: 'b_s5',
          emoji: '🎯',
          title: 'Les 6 grands cépages à connaître',
          body: 'ROUGES\nCabernet Sauvignon → cassis, poivron, tannique\nMerlot → prune, chocolat, rond\nPinot Noir → cerise, rose, délicat\n\nBLANCS\nChardonnay → pomme, beurre, polyvalent\nSauvignon Blanc → citron, herbe, vif\nRiesling → pêche, pétrole, acide\n\nCes six-là font partie des cépages les plus plantés et les plus vinifiés sur la planète : les connaître, c\'est décoder la moitié des cartes de restaurant du monde.\n\nRepère historique : le Cabernet Sauvignon a conquis le monde après le classement de 1855 à Bordeaux ; le Chardonnay après l\'arrêt de Paris de 1976, quand un Chardonnay californien a battu les Bourgognes en dégustation à l\'aveugle. Deux dates à placer en dîner.\n\nAccords express : Cabernet avec un magret ou une entrecôte (les tanins aiment le gras) ; Merlot avec un rôti de porc ; Pinot Noir avec un poulet aux champignons ; Chardonnay boisé avec un homard ; Sauvignon avec du chèvre frais ; Riesling avec une choucroute ou un curry doux.',
          highlight: 'Six cépages = la moitié des cartes de restaurant du monde décodée.',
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
          explanation: 'Le Chardonnay est le cépage blanc roi de la Bourgogne. Il est à l\'origine du Chablis, des grands Bourgognes blancs et du Champagne (en partie). Il est aujourd\'hui planté dans le monde entier, de la Californie à l\'Australie. Au magasin, un "Bourgogne blanc" à une quinzaine d\'euros est presque toujours 100 % Chardonnay, même si ce n\'est pas écrit.',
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
          explanation: 'Le Cabernet Sauvignon est reconnaissable à ses arômes de cassis, de poivron vert et de cèdre. C\'est le cépage roi de Bordeaux et de Napa Valley. Le poivron vient des pyrrazines : si tu le sens très vert, le raisin a sans doute manqué de maturité — bon indice en dégustation à l\'aveugle.',
        },
        {
          type: 'slide',
          id: 'b_s5b',
          emoji: '🍷',
          title: 'Tes bouteilles repères : sentir les cépages',
          body: 'ACCESSIBLE — Touraine Sauvignon, Domaine des Corbillières ou Paul Buisse (une dizaine d\'euros). Nez explosif d\'agrumes et de buis : impossible de le confondre. Avec un crottin de Chavignol, c\'est l\'accord manuel.\n\nACCESSIBLE BIS — Bourgogne Pinot Noir, Louis Jadot (15-25 €). Cerise, soie, fraîcheur : la porte d\'entrée du Pinot sans te ruiner.\n\nPRESTIGE — Meursault, Bouchard Père & Fils (compter 60-100 €). Le Chardonnay dans sa version opulente : beurre, noisette, grande longueur. Goûte-le à côté du Touraine : tu mesures l\'écart entre un blanc vif et un blanc de garde.\n\nCe qu\'elles t\'apprennent : associer un arôme à un nom, pour toujours.',
          highlight: 'Trois verres valent mieux que dix fiches : compare.',
          tip: 'Goûte le Sauvignon à 8 °C, le Pinot à 14-15 °C, le Meursault à 12-13 °C.',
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
          body: 'Le "terroir" c\'est l\'ensemble des facteurs naturels qui influencent un vin :\n\nLe sol (calcaire, argile, granit...)\nLe climat (chaud, frais, humide...)\nL\'exposition (pente, orientation...)\nLa proximité de l\'eau\n\nL\'exemple d\'école : un même Chardonnay planté à Chablis (nord, calcaire à huîtres, climat frais) donne un vin tendu et iodé ; à 200 km au sud, en Mâconnais (sols plus argileux, climat plus chaud), le même cépage donne un vin rond et fruité.\n\nAnecdote : au Moyen Âge, les moines de Cîteaux goûtaient littéralement la terre pour délimiter leurs parcelles. La science moderne (géologie, pédologie) leur a donné raison : leurs frontières suivent presque exactement les failles calcaires.\n\nPiège au restaurant : deux vins "Bourgogne Chardonnay" au même prix peuvent venir de terroirs opposés. Demande toujours le village ou l\'appellation exacte, pas seulement la région.\n\nAccord concret : Chablis tendu avec des huîtres ; Mâcon rond avec un poulet à la crème. Même cépage, deux dîners différents.',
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
          explanation: 'Le Chablis est une appellation — une zone géographique délimitée avec des règles de production précises. Elle fait partie de la grande région Bourgogne, et utilise exclusivement le cépage Chardonnay. Retiens la chaîne : région (Bourgogne) > appellation (Chablis) > climat ou lieu-dit (ex : Vaillons).',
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
              explanation: 'FAUX. "Bourgogne" indique la région. Le cépage n\'est généralement pas précisé sur les vins français — en Bourgogne, c\'est implicitement Pinot Noir (rouge) ou Chardonnay (blanc). Au supermarché, retourne la bouteille : la contre-étiquette indique souvent le cépage, même quand la face avant ne le dit pas.',
            },
            {
              id: 'd2',
              statement: 'Deux vins du même cépage peuvent être très différents selon leur terroir.',
              isTrue: true,
              explanation: 'VRAI. C\'est toute la magie du terroir. Un Chardonnay de Chablis (sol calcaire, climat frais) sera minéral et tendu. Un Chardonnay de Mâconnais (plus au sud, plus chaud) sera plus mûr et fruité. C\'est vérifiable en une soirée avec deux bouteilles.',
            },
            {
              id: 'd3',
              statement: 'Une appellation garantit la qualité d\'un vin.',
              isTrue: false,
              explanation: 'FAUX. Une appellation garantit l\'ORIGINE et le RESPECT DE RÈGLES de production (cépage autorisé, rendement max...). Mais la qualité dépend aussi du vigneron, du millésime et du soin apporté. Un village bien fait bat souvent un Premier Cru négligé.',
            },
          ],
        },
        {
          type: 'slide',
          id: 'b_s7b',
          emoji: '🪨',
          title: 'Tes bouteilles repères : goûter le terroir',
          body: 'ACCESSIBLE — Chablis, La Chablisienne ou William Fèvre (15-25 €). Vive, citronné, avec cette touche iodée du calcaire à huîtres. Avec des huîtres ou un ceviche, tu comprends le mot "minéral".\n\nPRESTIGE — Chablis 1er Cru Vaillons, Domaine Billaud-Simon ou William Fèvre (compter 40-60 €). Même village, mais une parcelle exposée plein sud : plus de matière, plus de longueur. La preuve que le terroir joue à l\'échelle de quelques centaines de mètres.\n\nCe qu\'elles t\'apprennent : le terroir n\'est pas un mythe, c\'est une différence gustative mesurable.',
          highlight: 'Même cépage, même village, deux parcelles : goûte l\'écart.',
          tip: 'Au magasin, compare les contre-étiquettes : le 1er Cru mentionne toujours son climat (Vaillons, Montmains...).',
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
          body: 'Sur une étiquette française, tu trouveras :\n\nL\'appellation / région (souvent en grand)\nLe millésime — l\'année de récolte\nLe domaine / château / producteur\nLe degré d\'alcool (en % vol)\nLa mention de qualité (AOP, IGP...)\n\nLe millésime, c\'est l\'année de récolte, pas de mise en bouteille. Des années comme le milieu des années 2010 sont réputées exceptionnelles en Bourgogne et à Bordeaux grâce à des étés chauds et secs.\n\nPièges à connaître avant d\'acheter : "Château" ne veut rien dire en Bourgogne (on dit "Domaine") ; "Vieille Réserve", "Cuvée Prestige" ou "Vin de pays" sans appellation sont des mentions commerciales non encadrées ; un Bordeaux avec un nom de château ronflant mais sans millésime ni appellation précise doit te rendre méfiant.\n\nRéflexe caviste : lis dans l\'ordre appellation → producteur → millésime → alcool. Un Bourgogne à 13,5 % d\'une maison réputée te rassure plus qu\'un "Grand Vin de France" à 14,5 % sans origine claire.\n\nAccord et garde : un blanc à 12-12,5 % se boit en général jeune et frais (fruits de mer) ; un rouge à 14 %+ demande souvent un plat riche (agneau, fromages affinés) et supporte mieux la garde.',
          highlight: 'Le millésime = l\'année de récolte, pas de mise en bouteille.',
          tip: 'Un bon millésime = une année météo idéale pour les raisins. Renseigne-toi sur les grandes années de chaque région avant d\'acheter.',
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
          explanation: 'Le millésime indique l\'année où les raisins ont été récoltés. C\'est une information clé : les conditions météo de cette année influencent directement la qualité et le style du vin. Attention : un vin "sans millésime" (souvent un Champagne Brut) est un assemblage de plusieurs années — ce n\'est pas un défaut, c\'est un choix de style.',
        },
        {
          type: 'slide',
          id: 'b_s9b',
          emoji: '👄',
          title: 'Ce qu\'on ressent en bouche',
          body: 'ACIDITÉ\nTu salives ? Tu sens une pointe fraîche ou piquante ? C\'est l\'acidité. Elle donne de la vivacité au vin. Les blancs du nord (Chablis, Muscadet) en ont beaucoup ; les rouges du sud, moins.\n\nSUCROSITÉ\nSensation ronde, douce, veloutée. Présente dans les vins moelleux ou liquoreux (Sauternes, Coteaux du Layon).\n\nALCOOL\nUne légère chaleur qui monte en fin de bouche. Plus un vin est alcoolisé (au-delà de 14 %), plus cette chaleur est présente. Elle doit rester intégrée, jamais brûlante.\n\nTANINS (vins rouges uniquement)\nTu connais la sensation d\'une tasse de thé très infusé qui assèche la bouche ? C\'est exactement les tanins. Ils viennent de la peau et des pépins du raisin rouge. Jeunes, ils sont rugueux ; avec dix ans de garde, ils deviennent soie.\n\nEn pratique : un Pinot Noir a des tanins fins et légers (parfait avec une volaille), un Cabernet Sauvignon a des tanins puissants (prévois une viande rouge grasse pour les adoucir).',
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
          explanation: 'La finale (ou persistance aromatique) est la durée pendant laquelle les arômes restent en bouche après avoir avalé. On la compte en secondes (les pros parlent de "caudalies", une caudalie = une seconde). Un vin simple tient 2-3 secondes, un grand vin 10 à 20 secondes ou plus. C\'est le meilleur rapport qualité-prix à évaluer au restaurant : une longue finale justifie souvent un prix élevé.',
        },
        {
          type: 'slide',
          id: 'b_s9c',
          emoji: '🍽️',
          title: 'Tes bouteilles repères : lire et ressentir',
          body: 'ACCESSIBLE — Beaujolais-Villages, Georges Duboeuf (une dizaine d\'euros). Étiquette limpide (appellation + millésime + producteur), tanins souples, alcool modéré : le vin-école pour t\'entraîner à décrire acidité et finale courte.\n\nPRESTIGE — Gevrey-Chambertin, Bouchard Père & Fils (compter 60-100 €). Même famille aromatique (fruits rouges), mais tanins denses, alcool intégré, finale de 10 secondes et plus. Tu sens physiquement ce que "persistance" veut dire.\n\nCe qu\'elles t\'apprennent : lire une étiquette bourguignonne (village sans mention de cépage) et calibrer ton palais entre finale courte et grande finale.\n\nAu restaurant : ose demander "quelle est la finale de ce vin ?" au sommelier — tu passeras pour un initié.',
          highlight: 'Même nez, deux finales : ton palais retient l\'écart.',
          tip: 'Chronomètre la persistance en secondes après avoir avalé : c\'est ta mesure la plus fiable.',
        },
      ],
    },

    // ══════════════════════════════════════════════════════════════════════════
    // MODULE 6 — En pratique : servir, accorder, partager
    // ══════════════════════════════════════════════════════════════════════════
    {
      id: 'bases_en_pratique',
      title: 'En pratique',
      emoji: '🍽️',
      activities: [
        {
          type: 'slide',
          id: 'b_pr_s1',
          emoji: '🌡️',
          title: 'La bonne température change tout',
          body: 'Un même vin peut sembler plat à 6 °C et brûlant à 24 °C. La température est le réglage le plus simple et le plus puissant dont tu disposes à table.\n\nRègle de poche : un blanc sec ou un Champagne se sert à 8-10 °C, un blanc plus rond à 10-12 °C, un rouge léger à 14-16 °C et un rouge structuré à 16-18 °C. Sors le rouge de la cave une heure avant, et le blanc du réfrigérateur dix minutes avant.\n\nLe reste n\'est que bon sens : goûte, et ajuste avec une carafe ou un seau à glace.',
          highlight: 'Blanc sec 8-10 °C · Rouge structuré 16-18 °C',
          tip: 'Un vin trop froid se réchauffe dans le verre. Un vin trop chaud ne refroidit jamais vraiment.',
        },
        {
          type: 'qcm',
          id: 'b_pr_q1',
          question: 'Tu sers un Chablis à des amis. Quel geste est le bon ?',
          choices: [
            { id: 'a', label: 'Le sortir du réfrigérateur 10 min avant, vers 10 °C' },
            { id: 'b', label: 'Le mettre au micro-ondes 20 secondes' },
            { id: 'c', label: 'Le servir à 25 °C pour libérer les arômes' },
            { id: 'd', label: 'Le laisser ouvert toute la nuit' },
          ],
          correctId: 'a',
          explanation: 'Un Chablis est un Chardonnay sec et tendu : 10-12 °C suffisent. Dix minutes hors du réfrigérateur lui rendent de la rondeur sans le rendre mou. Trop chaud, l\'acidité paraît faible et l\'alcool domine ; trop froid, le nez se ferme.',
        },
        {
          type: 'spot',
          id: 'b_pr_sp1',
          question: 'Quel geste aide un vin rouge jeune à s\'ouvrir ?',
          cards: [
            { id: 'a', emoji: '🫗', label: 'Le passer en carafe 30 minutes' },
            { id: 'b', emoji: '🧊', label: 'Ajouter des glaçons dans le verre' },
            { id: 'c', emoji: '🥤', label: 'Le mélanger avec du jus de fruit' },
            { id: 'd', emoji: '🌞', label: 'Le laisser au soleil jusqu\'au repas' },
          ],
          correctId: 'a',
          explanation: 'La carafe oxygène le vin et assouplit ses tanins : trente minutes suffisent souvent à un rouge jeune. Les glaçons et le jus dénaturent le vin, et le soleil le fait monter trop haut en température.',
        },
        {
          type: 'fill',
          id: 'b_pr_f1',
          instruction: 'Complète la phrase.',
          sentence: 'Sur une étiquette, le ___ indique l\'année de récolte du raisin.',
          options: ['domaine', 'millésime', 'cépage', 'degré'],
          correctAnswer: 'millésime',
          explanation: 'Le millésime est l\'année de la récolte. Les conditions météo de cette année-là expliquent pourquoi deux bouteilles du même domaine, à deux ans d\'écart, peuvent avoir des profils très différents.',
        },
        {
          type: 'slide',
          id: 'b_pr_sb',
          emoji: '🍷',
          title: 'Ta première cave idéale',
          body: 'Pour fêter tes bases, voici une mini-cave d\'apprentissage à construire au fil des mois : un Touraine Sauvignon (une dizaine d\'euros) pour la vivacité, un Mâcon-Villages Louis Jadot (une douzaine d\'euros) pour le Chardonnay franc, un Bourgogne Pinot Noir Louis Jadot (15-25 €) pour les tanins fins, un Beaujolais-Villages Georges Duboeuf (une dizaine d\'euros) pour le fruit, et quand tu veux te faire plaisir, un Meursault Bouchard Père & Fils (60-100 €) pour la grande finale.\n\nOuvre-les deux par deux, prends des notes, et sers chaque vin à bonne température. C\'est comme cela que naît un palais.',
          highlight: 'Cinq bouteilles, cinq leçons : ta progression tient dans un casier.',
          tip: 'Garde les étiquettes et note la finale en secondes : tu verras tes progrès.',
        },
      ],
    },
  ],
};
