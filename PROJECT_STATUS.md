# Texas Grillz — état du projet

## Statut : Phase 3 en cours (branche `feature/phase-3-components-effects`)

Le squelette technique et les assets sont en place. La Phase 3 (composants,
panier WhatsApp, catalogue, 3 effets visuels) est en cours d'implémentation
via subagent-driven-development, sur une branche dédiée dans un git worktree
isolé (`.worktrees/phase-3-components-effects`) — `main` n'est pas touché
tant que cette phase n'est pas mergée. Suivi détaillé (revues, décisions) :
`docs/superpowers/plans/2026-09-13-phase3-components-effects.md` et son
ledger d'exécution `.superpowers/sdd/2026-09-13-phase3-components-effects/progress.md`
(non commité, local au worktree).

### Phase 3 — avancement (22 tâches)

- **Bloc 1/5 (tooling + i18n) : terminé.** Tâches 1-2 complètes et revues
  (spec + qualité + ponytail-review), 0 finding résiduel.
  - Vitest + React Testing Library + GSAP installés et configurés.
  - Dictionnaire FR/EN + contexte de langue React (`lib/i18n/`).
- **Bloc 2/5 (données menu/succursales/panier/message WhatsApp) : terminé.**
  Tâches 3-6 complètes et revues, 0 finding bloquant.
  - `lib/data/menu.ts` : catalogue complet (20 plats, 5 catégories, bilingue).
  - `lib/data/succursales.ts` : 5 succursales, `PHONE_PLACEHOLDER`.
  - `lib/cart/CartContext.tsx` : état panier (lignes, succursale, modal).
  - `lib/cart/formatOrderMessage.ts` : message WhatsApp formaté (template
    blueprint respecté à l'identique, emojis inclus intentionnellement).
- **Bloc 3/5 (Logo, toggle langue, panier, modale dispatch, Header/Footer) : terminé.**
  Tâches 7-13 complètes et revues (spec + qualité + ponytail-review +
  audit impeccable par composant). Deux corrections notables en cours de
  route : zone cliquable des liens de nav/réseaux sociaux agrandie à
  36px (sous la barre WCAG 2.5.8 AA de 24px, avec marge), et gestion du
  focus initial/retour ajoutée à la modale de dispatch (focus trap complet
  et `inert` sur le contenu de fond restent différés à une tâche
  ultérieure, une fois la coquille de page en place).
  - `components/Logo.tsx`, `components/ui/LanguageToggle.tsx`,
    `components/order/CartButton.tsx`, `components/order/AbidjanDispatchModal.tsx`,
    `components/Providers.tsx`, `components/layout/Header.tsx`,
    `components/layout/Footer.tsx`.
- **Bloc 4/5 (les 3 effets : burger éclaté, masque braise, grill→assiette) : terminé.**
  Tâches 14-17 complètes et revues. Défaut transverse détecté et corrigé :
  le pattern `useState`+`useEffect` pour détecter `prefers-reduced-motion`
  (présent dans le plan initial des 3 effets) déclenche une vraie erreur
  ESLint (`react-hooks/set-state-in-effect`) ; remplacé par
  `useSyncExternalStore` dans les 3 composants. `npm run lint` : 0 erreur.
  - `components/sections/BraiseTitle.tsx` (+ `public/images/braise-poster.jpg`),
    `components/sections/Hero.tsx`, `components/sections/BurgerExplosion.tsx`,
    `components/sections/GrillToPlate.tsx`.
- **Bloc 5/5 (Catalogue, Succursales, app shell/polices, composition finale)** : à venir.

### Dette technique accumulée (à traiter après la Phase 3, pas bloquant)

- Focus trap complet + `inert` sur le contenu de fond pour la modale de
  dispatch WhatsApp (nécessite la coquille de page, pas encore en place
  au moment de la tâche 10).
- Gestion `onerror` pour le préchargement des 45 frames de l'explosion du
  burger (un échec de chargement bloque actuellement toute la section).
- Extraire un hook partagé `useReducedMotion()` — le même trio de fonctions
  (~15 lignes) est dupliqué à l'identique dans les 3 composants d'effet.
- Stratégie de chargement d'image (lazy / `next/image`) pour les 3 effets
  scroll — actuellement `<img>` simple, chargement immédiat partout.
- `Footer.tsx` : `aria-label="Réseaux sociaux"` est en français figé, ne
  suit pas le toggle de langue.

## En place

- **`docs/`** : `brief.md` et `blueprint.md` sont présents.
- **`raw-assets/`** : photos et vidéos sources (hero photos, explosion
  burger, braise, grill-to-plate) rangées par catégorie. Dossier exclu du
  dépôt git (fichiers de travail, potentiellement lourds).
- **`public/sequence-burger/`** : séquence de 45 frames JPEG (15 FPS) pour
  l'animation d'explosion du burger.
- **`public/loop-braise.mp4`** : boucle vidéo braise sans coupure visible
  (raccord en fondu), H.264 muet.
- **`public/images/menu/`** : 3 photos hero (texas-monster-burger,
  smokey-bbq-ribs, poulet-braise), upscalées à 1600px sur le côté court.
- **`public/images/grill-to-plate/`** : grill-state et plated-state, mêmes
  dimensions exactes pour un crossfade propre.

## Prochaine étape — Phase 3

Construction des composants et du contenu de page (menu, textes, charte
graphique, effets visuels/scroll) à partir des assets traités et du
blueprint.
