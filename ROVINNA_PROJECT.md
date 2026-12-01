# ROVINNA — Récap Projet

## Concept
Rovinna est le **Duolingo du vin**. L'objectif est de faire découvrir le vin de façon ludique,
progressive et sociale — une région par mois, avec des leçons interactives, des dégustations
guidées, des défis entre amis et un suivi de progression gamifié.

La méthode pédagogique suit : région → histoire → terroir → cépages → appellations →
grandes maisons → grands noms → bouteilles → plats → dégustation → quiz.

---

## Mascotte
**Goutte** — une goutte de vin SVG animée, présente dans toute l'app.
4 humeurs : `happy` / `thinking` / `excited` / `neutral`.
Composant : `components/Mascot.tsx`, prop `mood` et `size`.

---

## Stack technique
- **Framework** : Expo 57 + expo-router (file-based routing)
- **Auth & DB** : Supabase (projet `ryulgwrigqcmzydtxobj`, région eu-central-1)
- **State** : Zustand (`store/useUserStore.ts`)
- **Fonts** : Cormorant Garamond (titres) + Inter (corps) via `@expo-google-fonts`
- **SVG** : react-native-svg
- **IA** : OpenAI (chatbot sommelier)
- **Styling** : StyleSheet React Native, palette bordeaux/crème

### Palette couleurs
| Token | Valeur | Usage |
|-------|--------|-------|
| wine | `#8B0030` | CTA, accents |
| wineLight | `#C0395B` | Hover, variante |
| bg | `#FBF7F4` | Fond global |
| text | `#1A0008` | Texte principal |
| muted | `#9E8A8F` | Texte secondaire |
| border | `#E8D5DB` | Bordures |

---

## Structure de navigation (expo-router)

```
app/
├── _layout.tsx              ← Guard auth → onboarding → tabs
├── auth/callback.tsx        ← Deep link OAuth/email
├── (auth)/
│   ├── _layout.tsx
│   └── index.tsx            ← Welcome + Apple/Google/Email
├── (onboarding)/
│   ├── _layout.tsx
│   ├── birthdate.tsx        ← Date de naissance + majorité 18+ (1 seule fois, table privée)
│   ├── username.tsx         ← Choix pseudo public @...
│   └── chat.tsx             ← Chat avec Goutte (niveau, style, régions)
└── (tabs)/
    ├── _layout.tsx          ← Barre de navigation principale
    ├── index.tsx            ← Page d'accueil
    ├── memo.tsx             ← Fiches mémo
    ├── profile.tsx          ← Profil & social
    └── chat.tsx             ← Chatbot IA sommelier
```

---

## Schéma base de données (Supabase)

### `profiles`
| Colonne | Type | Description |
|---------|------|-------------|
| id | uuid | = auth.users.id |
| username | text unique | Pseudo public @... |
| avatar_url | text | |
| wine_level | text | debutant / amateur / passionne / expert |
| favorite_styles | text[] | rouge, blanc, rosé, bulles |
| favorite_regions | text[] | régions préférées |
| xp | integer | Points d'expérience |
| streak | integer | Jours consécutifs |
| last_activity_date | date | Pour calcul streak |
| onboarding_completed | boolean | |

### `friendships`
Relation bidirectionnelle, statuts : `pending` / `accepted` / `blocked`.

### `wine_sessions`
Sessions de dégustation/quiz. Types : `quiz` / `tasting` / `challenge`.
Champ `metadata` jsonb pour données spécifiques.

### Vue `leaderboard`
Top joueurs par XP, publique.

### Fonction `add_xp(user_id, xp)`
Ajoute de l'XP + met à jour le streak automatiquement.

---

## Page d'accueil (tabs/index)
- **Avatar + pseudo** de l'utilisateur
- **Niveau** (débutant → expert) avec barre de progression XP
- **Streak** du jour
- **Mission actuelle** : région en cours d'apprentissage
- **Bouton "Continuer la leçon"**
- **Dernières activités / amis actifs**

---

## Module Leçon — Découverte d'une région

Chaque région est une leçon complète décomposée en séquences :

1. **Diaporama** — slides illustrées (histoire, carte, terroir, cépages)
2. **QCM** — questions à choix multiple avec feedback immédiat
3. **Mini-jeux** — ex: glisser-déposer les appellations sur une carte, relier cépage/région
4. **Dégustation guidée** — l'app recommande X bouteilles à acheter/goûter :
   - Bouteilles recommandées avec arômes attendus
   - Plats suggérés pour l'accord mets-vins
   - Fiche de dégustation à remplir (nez, bouche, note, plat)
5. **En pratique** — service, température et accord mets-vin adaptés à la région
6. **Badge de région** — débloqué à la validation de l'examen ✓

### Contenu du mois 1 (Bourgogne) — déjà documenté
- Règle d'or : Région ≠ Appellation ≠ Cépage
- Repères : Chablis → Chardonnay frais ; Côte de Nuits/Beaune → Pinot Noir ; Mâconnais → Chardonnay mûr
- 3 maisons : Louis Jadot (1859), Joseph Drouhin (1880), Bouchard Père & Fils (1731)
- Grands noms : Robert Drouhin, Aubert de Villaine (DRC), Lalou Bize-Leroy, Henri-Frédéric Roch
- 3 bouteilles : Chablis, Bourgogne Pinot Noir, Pouilly-Fuissé / Saint-Véran
- Défi final : dégustation à l'aveugle "Détective Bourguignon" (vins A/B/C)

---

## Page Fiches Mémo (tabs/memo)
- Toutes les régions déjà parcourues
- Cartes retournables (flip cards) : recto = question, verso = réponse
- Filtres par région, cépage, appellation
- Mode révision rapide (swipe like Tinder)

---

## Page Profil & Social (tabs/profile)
- Pseudo, avatar, niveau, XP, streak
- **Badges** de régions débloqués (diplômes)
- **Cave personnelle** : liste des vins dégustés, notes, millésimes
- **Partage** : dégustations, diplômes (export image)
- **Amis** : recherche par @pseudo, demandes en attente, classement entre amis
- **Paramètres** :
  - Déconnexion
  - Contacter le support
  - Notifications
  - Confidentialité

---

## Chatbot IA Sommelier (tabs/chat)
- Alimenté par OpenAI (clé dans `.env` côté serveur)
- Cas d'usage :
  - Aide à l'achat : "J'ai un budget de 20€, je veux un rouge pour un agneau"
  - Apprentissage libre : "Explique-moi le terroir de Pomerol"
  - Conseils accord mets-vins
  - Questions sur les régions déjà apprises
- Mascotte Goutte présente dans l'interface
- Historique de conversation persisté

---

## Gamification (inspiration Duolingo)
| Élément | Description |
|---------|-------------|
| XP | Gagné à chaque leçon, QCM, dégustation |
| Streak | Jours consécutifs d'activité |
| Badges | Un par région validée (test réussi) |
| Classement | Entre amis + global |
| Niveaux | Débutant → Amateur → Passionné → Expert |
| Missions | Défi hebdomadaire / mensuel par région |

---

## Auth
- **Email + mot de passe** ✓ (avec confirmation email + deep link)
- **Google OAuth** ✓ (via WebBrowser + Supabase, client secret côté Supabase uniquement)
- **Apple OAuth** — en attente (bouton noir placeholder, nécessite Apple Developer account)
- Redirect URL : `rovinna://auth/callback`

---

## Fichiers clés
| Fichier | Rôle |
|---------|------|
| `lib/supabase.ts` | Client Supabase avec AsyncStorage |
| `store/useUserStore.ts` | État global utilisateur (Zustand) |
| `components/Mascot.tsx` | Mascotte SVG réutilisable |
| `components/icons/GoogleLogo.tsx` | Logo Google SVG |
| `components/icons/AppleLogo.tsx` | Logo Apple SVG |
| `constants/fonts.ts` | Tokens typographiques |
| `hooks/useFonts.ts` | Chargement des Google Fonts |
| `supabase/migrations/001_init.sql` | Schéma DB initial |
| `.env` | Clés Supabase (ne jamais committer) |

---

## À venir (prochaines étapes)
- [ ] Page d'accueil complète (XP, streak, mission)
- [ ] Module leçon Bourgogne (diaporama + QCM + mini-jeux)
- [ ] Système de dégustations avec recommandations bouteilles
- [ ] Fiches mémo flip cards
- [ ] Profil complet + cave + badges
- [ ] Chatbot IA sommelier
- [ ] Google OAuth finalisation (test en production)
- [ ] Apple OAuth (compte Apple Developer)
- [ ] Notifications push (streaks, nouveaux défis)
