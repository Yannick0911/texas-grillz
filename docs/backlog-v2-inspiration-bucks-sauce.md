# Backlog DA V1.5 / V2 — inspiration Bucks Sauce (buckssauce.com)

Source : Bucks Sauce, Site of the Day Awwwards, stack GSAP + Vercel. Analyse
issue d'un rapport de reverse-engineering externe. Trois niveaux de fiabilité
dans ce qui suit :

1. **Effet identifié** — fiable (visuellement reconnaissable).
2. **Méthode/technique pour le construire** — fiable, mais parce que ce sont
   des recettes standard de l'industrie (documentées indépendamment de ce
   site), pas parce que le rapport les a mesurées avec précision.
3. **Réglages chiffrés exacts** (hex, durées, easing, coefficients) — non
   fiables, et de toute façon non transposables tels quels : à calibrer à
   l'œil sur nos propres assets le jour venu, quelle que soit leur exactitude
   d'origine.

Ne rien intégrer pendant l'exécution du plan Phase 3 en cours. À réévaluer une
fois la V1 livrée.

## Candidats V1.5 (coût faible, pas de nouveau contenu requis)

### Lenis (smooth scroll inertiel)
Couche globale, se branche sur le ticker GSAP déjà utilisé par ScrollTrigger.
Améliore la sensation des 3 effets existants sans toucher à leur logique.
**Méthode** : synchroniser le ticker de Lenis avec `gsap.ticker.add()`,
appeler `ScrollTrigger.update()` sur l'événement `scroll` de Lenis, désactiver
le `lagSmoothing` natif de GSAP pour éviter un double lissage concurrent. Les
ScrollTrigger déjà construits (burger éclaté, braise, grill→assiette)
n'ont normalement pas besoin d'être réécrits, seul le driver de scroll change.

### Clip-path / reveal de texte sur les titres H2
Au-delà du H1 déjà prévu avec le masque vidéo braise, coût faible, réutilise
GSAP déjà en place. **Méthode** : wrapper `overflow: hidden` autour de chaque
ligne de texte, translation `Y: 100% → 0%` déclenchée à l'entrée dans le
viewport (`ScrollTrigger` en mode `toggleAction`, pas forcément en scrub).

## Backlog V2 (nécessite du contenu ou des assets non définis actuellement)

### Parallax asymétrique (éléments flottants en hero)
Nécessite de nouvelles icônes/illustrations non présentes dans le Blueprint
actuel. **Méthode** : chaque élément reçoit un multiplicateur de vélocité de
scroll différent (`ScrollTrigger` avec un `scrub` et un `yPercent` propre par
élément) — le principe même du parallax, indépendant du multiplicateur exact.

### Horizontal content switching (type "choisis ton arme")
Pertinent pour une future refonte du Catalogue en carrousel horizontal plutôt
qu'en grille — implique de refaire un composant déjà construit en V1, pas une
simple addition. **Méthode** : conteneur `flex` de largeur `W_total >> 100vw`,
section parente pinnée, translation `X` du conteneur enfant sur
`translate3d` (compositing GPU, pas de reflow), distance de fin du
ScrollTrigger calée sur la largeur réelle du track pour un ratio 1:1 avec la
molette.

### Sticky pinned stacking cards
Bon candidat pour une future section "Pourquoi Texas Grillz" (arguments de
vente), qui n'existe pas encore dans le Blueprint — dépend de contenu à
définir avec le client d'abord. **Méthode** : une section wrapper haute
(plusieurs `100vh`), chaque carte pinnée via `ScrollTrigger` à son tour avec
un `z-index` incrémental, légère réduction d'échelle des cartes sous-jacentes
pour l'illusion de profondeur.

## Note méthodologique

Si une fidélité exacte à un site de référence est un jour recherchée,
inspecter le site réel via les DevTools du navigateur plutôt que de se fier à
un rapport de reverse-engineering tiers — ce type de rapport tend à présenter
des estimations visuelles avec une précision numérique qu'il n'a pas les
moyens de garantir.
