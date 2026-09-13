# Texas Grillz — état du projet

## Statut : Phase 3 terminée et revue de branche complète (branche `feature/phase-3-components-effects`, non mergée)

Le squelette technique, les assets traités, et l'intégralité des composants,
du panier WhatsApp, du catalogue et des 3 effets visuels sont en place,
vérifiés (tests automatisés + vérification visuelle en navigateur réel), et
ont passé une revue finale de branche complète (37 commits revus dans leur
ensemble, au-delà de chaque revue individuelle par tâche). Le travail vit
sur une branche dédiée dans un git worktree isolé
(`.worktrees/phase-3-components-effects`) — `main` n'a pas été touché.
Reste à faire : décision de merge par un humain (aucun `git push` effectué).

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
`npm run test` (43/43), `npm run build` (build de production propre) —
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

**Revue finale de branche** (modèle le plus capable, vue d'ensemble sur les
37 commits) : 0 finding critique, plusieurs findings importants trouvés
qu'aucune revue individuelle par tâche ne pouvait voir (voir dette
technique ci-dessous) — 4 corrigés immédiatement (noms de plats du panier
non traduits en anglais, `<html lang>` figé sur "fr", absence de test
couvrant l'anglais, commentaire de placeholder manquant), le reste
explicitement différé avec justification.

## Placeholders / TODO avant mise en production

- **Numéros WhatsApp réels** : `lib/data/succursales.ts` utilise
  `PHONE_PLACEHOLDER` pour les 5 succursales — aucun numéro réel n'a été
  fourni. **Bloquant avant mise en prod.**
- **Logo définitif** : `components/Logo.tsx` est un wordmark typographique
  temporaire, isolé dans ce composant pour un remplacement trivial.
- **Polices Clash Display / Satoshi** : chargées via CDN Fontshare, pas de
  fichiers auto-hébergés — dépendance externe à surveiller.

## Dette technique accumulée (à traiter après la Phase 3, pas bloquant)

**Priorité haute — avant mise en ligne réelle (pas avant ce merge de branche) :**

- **Masque SVG du titre braise (`BraiseTitle.tsx`) jamais vérifié hors
  Chromium.** Le support WebKit de `mask-image: url(#id)` référençant un
  `<mask>` SVG sur du contenu HTML est historiquement le plus fragile des 3
  moteurs. Si ça ne s'applique pas, le H1 s'affiche comme un simple
  rectangle de vidéo sans aucun texte visible — le seul titre visible de la
  page disparaîtrait. **À vérifier sur un vrai Safari/iOS avant toute mise
  en production.**
- **Deux `ScrollTrigger` épinglés créés hors de l'ordre du document**
  (`BurgerExplosion`, `GrillToPlate`) — GSAP exige que les triggers épinglés
  soient créés dans l'ordre du document (ou avec `refreshPriority`), car
  chaque pin injecte une hauteur d'espacement qui décale les triggers
  suivants. `BurgerExplosion` crée le sien seulement après le chargement
  asynchrone de ses 45 images, donc plus tard que `GrillToPlate` bien qu'il
  apparaisse avant sur la page — invisible en dev local (images quasi
  instantanées) mais réel sur une connexion mobile lente. Fix : un
  `ScrollTrigger.refresh()` après le chargement des images.

**Priorité normale :**

- **`unitPriceOf` dupliqué à l'identique** entre `CartContext.tsx` et
  `formatOrderMessage.ts` — si les deux divergent un jour, le total affiché
  dans le panier et celui envoyé sur WhatsApp pourraient silencieusement ne
  plus correspondre. `lib/data/menu.ts` exporte aussi `getBasePrice` et
  `getMenuItemsByCategory`, tous deux inutilisés en production. À
  consolider en une seule fonction dans `lib/data/menu.ts`.
- **Couverture i18n incomplète (texte accessible)** : 9 emplacements
  (`Footer`, `Catalogue` x2, `Succursales`, `Hero`, `BurgerExplosion` x2,
  `GrillToPlate`, plus 2 textes `alt`) restent en français figé quel que
  soit le togle de langue — chaque cas avait été individuellement jugé
  mineur lors de sa propre revue de tâche, mais l'effet cumulé (un
  utilisateur de lecteur d'écran en mode anglais navigue une structure
  entièrement française) mérite une passe dédiée avec de nouvelles clés de
  dictionnaire.
- **Space Grotesk chargée et son token CSS défini mais jamais utilisé**
  nulle part dans le code — contrainte du plan non respectée (prévue pour
  les sous-titres/badges), poids mort au chargement (police + preload).
  Même chose pour `--color-accent-gold`. À appliquer ou supprimer.
- **Pas de test d'intégration pour le chemin des variantes de portion**
  (`label.fr` utilisé comme clé de jointure non typée entre `Catalogue` →
  `CartContext` → `formatOrderMessage` — un désaccord silencieux donnerait
  un prix de 0 plutôt qu'une erreur).
- Focus trap complet + `inert` sur le contenu de fond pour la modale de
  dispatch WhatsApp (nécessite une réflexion sur la coquille de page).
- Gestion `onerror` pour le préchargement des 45 frames de l'explosion du
  burger (un échec de chargement bloque actuellement toute la section, qui
  est en plus épinglée — un blanc plein écran).
- Extraire un hook partagé `useReducedMotion()` — le même trio de fonctions
  (~15 lignes) est dupliqué à l'identique dans les 3 composants d'effet
  (duplication sans risque, fonctions pures sans état).
- Stratégie de chargement d'image (lazy / `next/image`) pour les 3 effets
  scroll — actuellement `<img>` simple, chargement immédiat partout.
- **Titre braise (`BraiseTitle.tsx`) sur mobile étroit (~390px)** : le
  premier mot ("LA BRAISE") s'affiche net et lisible, mais le second
  ("D'ABIDJAN") est entièrement hors du cadre visible (pas juste rogné en
  bordure). Cause identifiée : `textLength="760"` est exprimé dans l'espace
  de coordonnées de l'élément masqué (760px), donc le texte ne tient que
  si le H1 fait au moins ~760px de large. L'`aria-label` du H1 porte le
  texte complet (aucune régression d'accessibilité) et le tagline en
  dessous reste lisible en texte brut. Amélioration réelle par rapport au
  bug d'origine (texte totalement illisible à toutes les tailles).
- Bouton "Votre commande" sur les cartes Succursales (devrait être un
  verbe d'action, pas un nom — défaut du plan, pas de l'implémentation ;
  nécessite une nouvelle clé de dictionnaire).
- `Footer.tsx` : `aria-label="Réseaux sociaux"` est en français figé, ne
  suit pas le toggle de langue (inclus dans le point i18n ci-dessus). Même
  limite sur le `aria-label` du sélecteur de portion dans `Catalogue.tsx`.
- Boutons +/- de quantité dans la modale de dispatch (~24×32px) : les
  cibles tactiles les plus petites de l'appli — tout le reste a été
  agrandi à 35-40px lors des revues de tâches individuelles.
- Pas de verrouillage du défilement de fond quand la modale de dispatch
  est ouverte.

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

Décision de merge de `feature/phase-3-components-effects` vers `main` par
un humain. Aucun `git push` n'a été effectué.
