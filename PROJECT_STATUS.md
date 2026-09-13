# Texas Grillz — état du projet

## Statut : Phase 3 terminée (branche `feature/phase-3-components-effects`, non mergée)

Le squelette technique, les assets traités, et l'intégralité des composants,
du panier WhatsApp, du catalogue et des 3 effets visuels sont en place et
vérifiés (tests automatisés + vérification visuelle en navigateur réel).
Le travail vit sur une branche dédiée dans un git worktree isolé
(`.worktrees/phase-3-components-effects`) — `main` n'a pas été touché.
Reste à faire avant merge : revue finale de branche complète (`finishing-a-
development-branch`), puis décision de merge par un humain.

Suivi détaillé de l'exécution (22 tâches, revues, décisions, rulings) :
`docs/superpowers/plans/2026-09-13-phase3-components-effects.md` et son
ledger `.superpowers/sdd/2026-09-13-phase3-components-effects/progress.md`
(non commité, local au worktree — sera supprimé après le merge).

## Phase 3 — ce qui a été construit (22/22 tâches)

- **Données** : `lib/data/menu.ts` (catalogue complet, 20 plats / 5
  catégories, bilingue), `lib/data/succursales.ts` (5 succursales,
  `PHONE_PLACEHOLDER`), `lib/cart/CartContext.tsx` (état panier), `lib/cart/
  formatOrderMessage.ts` (message WhatsApp formaté selon le template du
  blueprint).
- **i18n** : `lib/i18n/` — dictionnaire FR/EN + contexte de langue React,
  sans routing par préfixe de locale.
- **Composants** : `Logo`, `LanguageToggle`, `CartButton`,
  `AbidjanDispatchModal` (panier + sélection succursale + coordonnées +
  dispatch WhatsApp), `Header`, `Footer`, `Catalogue` (20 plats, ajout au
  panier, sélecteur de portion), `Succursales` (5 cartes).
- **3 effets visuels** : `BurgerExplosion` (scrub canvas 45 frames via GSAP
  ScrollTrigger), `BraiseTitle` (H1 masqué par la boucle vidéo braise, SVG
  mask), `GrillToPlate` (crossfade scrollé grill → assiette).
- **App shell** : polices Clash Display / Satoshi (Fontshare CDN) + Space
  Grotesk / IBM Plex Mono (`next/font/google`), palette 60-30-10, page
  d'accueil composée (`app/page.tsx`).

Vérification finale : `npm run lint` (0 erreur), `npm run typecheck`,
`npm run test` (42/42), `npm run build` (build de production propre) —
tous exécutés fraîchement et propres au dernier commit de la branche.
Vérification visuelle en navigateur réel (Chromium via Playwright, installé
temporairement pour cette vérification puis désinstallé — aucune trace dans
`package.json`) à 3 largeurs (390/800/1440px) : scroll, ajout au panier,
ouverture de la modale de dispatch, émulation `prefers-reduced-motion`,
zéro erreur console. Cette vérification a permis de détecter et corriger 2
défauts réels invisibles aux tests jsdom (détail dans le ledger) : le
masque SVG du titre braise était illisible en pratique (corrigé, avec une
limite connue sur mobile très étroit — voir dette technique), et la modale
de dispatch WhatsApp n'avait aucune mise en page réelle (corrigée).

## Placeholders / TODO avant mise en production

- **Numéros WhatsApp réels** : `lib/data/succursales.ts` utilise
  `PHONE_PLACEHOLDER` pour les 5 succursales — aucun numéro réel n'a été
  fourni. **Bloquant avant mise en prod.**
- **Logo définitif** : `components/Logo.tsx` est un wordmark typographique
  temporaire, isolé dans ce composant pour un remplacement trivial.
- **Polices Clash Display / Satoshi** : chargées via CDN Fontshare, pas de
  fichiers auto-hébergés — dépendance externe à surveiller.

## Dette technique accumulée (à traiter après la Phase 3, pas bloquant)

- **Titre braise (`BraiseTitle.tsx`) sur mobile étroit (~390px)** : le
  premier mot ("LA BRAISE") s'affiche net et lisible, mais le second
  ("D'ABIDJAN") est entièrement hors du cadre visible (pas juste rogné en
  bordure). L'`aria-label` du H1 porte le texte complet (aucune régression
  d'accessibilité) et le tagline en dessous reste lisible en texte brut.
  Amélioration réelle par rapport au bug d'origine (texte totalement
  illisible à toutes les tailles), mais mériterait une passe dédiée de
  typographie responsive.
- Focus trap complet + `inert` sur le contenu de fond pour la modale de
  dispatch WhatsApp (nécessite une réflexion sur la coquille de page).
- Gestion `onerror` pour le préchargement des 45 frames de l'explosion du
  burger (un échec de chargement bloque actuellement toute la section).
- Extraire un hook partagé `useReducedMotion()` — le même trio de fonctions
  (~15 lignes) est dupliqué à l'identique dans les 3 composants d'effet.
- Stratégie de chargement d'image (lazy / `next/image`) pour les 3 effets
  scroll — actuellement `<img>` simple, chargement immédiat partout.
- `Footer.tsx` : `aria-label="Réseaux sociaux"` est en français figé, ne
  suit pas le toggle de langue. Même limite sur le `aria-label` du
  sélecteur de portion dans `Catalogue.tsx`.

## En place (assets, Phases 1-2)

- **`docs/`** : `brief.md` et `blueprint.md`.
- **`raw-assets/`** : sources brutes (hero photos, explosion burger,
  braise, grill-to-plate), exclues du dépôt git.
- **`public/sequence-burger/`** : 45 frames JPEG (15 FPS).
- **`public/loop-braise.mp4`** : boucle vidéo braise, H.264 muet.
- **`public/images/menu/`** : 3 photos hero, 1600px sur le côté court.
- **`public/images/grill-to-plate/`** : grill-state et plated-state, mêmes
  dimensions.

## Prochaine étape

Revue finale de la branche complète (whole-branch review), puis merge de
`feature/phase-3-components-effects` vers `main` sur décision humaine.
Aucun `git push` n'a été effectué.
