# Plan - Échantillon V2 : Hero + Burger Éclaté fusionnés

## Objectif de l'expérience

Tester l'hypothèse que le problème n'est pas un détail de réglage mais la
structure elle-même (3 sections construites séparément, patchées
successivement) contre une reconstruction pensée d'un bloc, sur le modèle
structurel réel de buckssauce.com : une seule séquence d'ouverture continue
(pin + scrub), pas des sections indépendantes empilées.

**Isolation de la variable testée** : on garde la palette et la typographie
Texas Grillz actuelles (orange/charcoal, Clash Display/Satoshi) - on ne
copie pas la palette crème/brun de Bucks Sauce. Si on changeait la charte
en même temps que la structure, on ne saurait pas laquelle des deux a
réellement amélioré le résultat. On teste une chose à la fois.

**Hors scope de cet échantillon** : écran de chargement (naturel comme
étape suivante si cette approche est validée, mais pas mélangé à ce test),
Catalogue, Succursales, Footer, GrillToPlate, panier/WhatsApp, i18n - tout
le reste de la page continue tel quel, inchangé, juste après cette nouvelle
section fusionnée.

## Sécurité de l'expérience (git)

Nouvelle branche **`experiment/v2-hero-bucks-inspired`**, créée à partir de
`feature/floating-dishes-3d` (l'état actuel, celui que tu viens de juger -
pas `main`, qui n'a pas le travail 3D). Rien n'est perdu ni écrasé ; les
deux branches existantes restent consultables et comparables.

## Ce qu'on réutilise tel quel - pas de réinvention

- Le mécanisme de masque vidéo du titre (`BraiseTitle`, déjà fonctionnel).
- La logique de dessin des 45 frames du burger éclaté (déjà détourée, déjà
  en WebP) - seul son déclencheur de scroll change, pas son code de rendu.
- Le composant `FloatingDish` (modèle 3D du burger, déjà éclairé,
  compressé, avec fallback WebGL).
- Lenis (déjà global), les patterns GSAP ScrollTrigger déjà en place.

## Nouvelle structure - une seule séquence pinnée

Un seul wrapper de section, pinné sur une grande distance de scroll (~400vh
à ajuster à l'usage), avec **un seul `ScrollTrigger` maître** pilotant trois
sous-progressions au lieu de trois triggers séparés qui se disputaient
l'ordre du document - ça résout au passage un point de dette technique déjà
identifié (ordre de création des pins).

**Phase 0 - 0 à 10% de la progression** : titre "LA BRAISE D'ABIDJAN" net
et pleinement visible (masque braise actuel), tagline et CTA visibles. En
fond : la première frame du burger (assemblé), légèrement assombrie pour
rester secondaire.

**Phase 1 - 10 à 60%** : le burger éclaté avance dans sa séquence de 45
frames en fond (même scrub qu'avant, juste remappé sur cette plage), le
titre/tagline/CTA s'effacent progressivement (fondu + léger déplacement,
pas une coupure nette). Le burger 3D apparaît en fondu et commence son
mouvement de parallax.

**Phase 2 - 60 à 100%** : le burger éclaté est en position finale
(pleinement séparé), tient en fond. Le burger 3D est maintenant l'élément
dominant au premier plan. Fin du pin, la page continue normalement vers le
Catalogue.

## Vérification attendue

Scroll réel (molette, pas de saut) desktop et mobile. **Captures à chaque
limite de phase** (0%, 25%, 50%, 75%, 100% de la progression de la
séquence), pas seulement avant/après, pour que je puisse juger l'enchaînement
sans avoir à scroller moi-même en premier lieu. Commit dédié sur la nouvelle
branche, aucun push, serveur de dev actif avec l'URL.
