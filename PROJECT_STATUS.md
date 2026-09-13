# Texas Grillz — état du projet

## Statut : scaffold + assets traités, en attente de la Phase 3 (composants)

Le squelette technique du projet est en place (Next.js/TypeScript/App Router
+ Tailwind CSS, outillage du kit, hook pre-commit gitleaks, dotenvx). Les
assets bruts ont été rangés et traités. Aucun composant ni contenu de page
n'a encore été construit.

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
