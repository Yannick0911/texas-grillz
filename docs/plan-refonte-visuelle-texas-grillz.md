# Plan de refonte visuelle - Texas Grillz (fichier vivant)

Statut de chaque section tenu à jour au fil de l'avancement. Une section
`⏳` n'a pas encore été cadrée - ne pas improviser dessus, se référer aux
règles du fichier `rules-gemini-texas-grillz.md` ("Quand douter, quand
demander").

## 1. Bugs techniques (rectangle invisible, vidéo tronquée, image mystère, jank)
**Statut : ✅ Finalisé**

Diagnostiqués et corrigés par Claude Code, vérifiés par scroll réel
desktop/mobile, tests/typecheck/lint/build verts. 5 commits sur
`feature/floating-dishes-3d`, aucun push.

- Burger 3D "disparaissant" : cause = bascule brute `visible: true/false`
  au moment où une section de même couleur de fond le recouvre. Fix :
  fondu d'opacité sur 15% de la plage de scroll.
- Vidéo braise tronquée : cause = ratio du conteneur (~4:1) très différent
  du 16:9 natif, `object-fit: cover` ne montrait qu'une bande centrale sans
  flamme utile à cette hauteur. Fix : `object-position: 50% 85%`.
- Image de plat en bas de page : cause = hauteur insuffisante après la
  section sticky `GrillToPlate` pour qu'elle se dégage avant la fin du
  document. Fix : `min-h-screen` sur Succursales.
- Jank au scroll : cause = boucle de rendu React Three Fiber active en
  continu même hors champ. Fix : `frameloop="demand"` + `invalidate()`
  ciblé, `dpr` réduit à [1, 1.5].

**Point ouvert, non bloquant** : mesures de performance faites sur un
environnement en rendu logiciel (SwiftShader), pas un vrai GPU - à
reconfirmer sur device réel (test tél. sur réseau local) avant de
considérer la question de performance définitivement close, notamment pour
la fenêtre Hero où le burger (208k triangles, plancher de compression déjà
atteint) reste le poste de coût dominant.

## 2. Hero - Direction visuelle
**Statut : ⚠️ Cadré par hypothèse, pas par capture réelle - à valider dès
qu'une capture du Hero post-fix (bugs 1 et 2) est disponible, avant
exécution si possible.**

**Hypothèse de départ (non vérifiée)** : Header (Logo + nav) en haut, H1
"LA BRAISE D'ABIDJAN" masqué par `loop-braise.mp4` (recadrage 50%/85% déjà
corrigé), tagline en dessous, CTA "Voir le menu", modèle 3D du burger
quelque part dans la section (fondu d'opacité déjà corrigé, bug 1). **Si
l'état réel diffère sur un point non couvert ci-dessous, garder l'existant
et n'appliquer que les changements listés.**

**Composition cible** (esprit Bucks Sauce : titre imposant + élément
produit en profondeur, pas deux objets juxtaposés au hasard) :

- Le titre reste l'élément dominant, centré, pleine largeur - ne pas le
  réduire pour faire de la place au burger.
- Le burger 3D est positionné **derrière le titre en profondeur visuelle**
  (z-index inférieur au texte, devant le fond vidéo), partiellement masqué
  par le bas des lettres du H1 - pour ancrer les deux éléments ensemble
  plutôt que de laisser le burger flotter seul dans un espace vide (cause
  probable du ressenti "flotte dans le vide" signalé).
- Taille : ~35-45% de la largeur du viewport sur desktop, centré
  horizontalement, tiers supérieur du burger chevauchant le tiers inférieur
  du titre. Sur mobile : ~55-60% de la largeur ; si le chevauchement nuit à
  la lisibilité du titre à cette taille d'écran, repositionner sous le
  titre plutôt que de forcer le chevauchement - jugement visuel requis ici,
  pas de chiffre imposé.
- Rotation idle : conservée, amplitude légèrement réduite (le burger reste
  un élément de profondeur, pas le point d'attention principal).
- Parallax au scroll : vitesse de sortie du Hero différente entre le texte
  (normale) et le burger (~0.5×, plus lent) - méthode déjà documentée dans
  `docs/backlog-v2-inspiration-bucks-sauce.md`.
- Éclairage : traitement contre-jour chaud déjà établi, inchangé.

**Ribs et poulet** : restent uniquement à leurs emplacements déjà prévus
(transitions Catalogue/GrillToPlate), pas dans le Hero. Le problème "à
peine visibles" vient probablement de la taille/opacité à ces
emplacements, pas du placement - augmenter leur taille d'affichage par
paliers (×1.5 à ×2, vérifier visuellement à chaque palier, même méthode que
pour l'agrandissement du burger 2D) et vérifier via `elementsFromPoint`
qu'aucun élément opaque ne les recouvre.

**CTA et tagline** : contenu et position inchangés, sauf conflit de
lisibilité avec le chevauchement du burger - dans ce cas, ajuster
l'opacité du burger dans cette zone précise plutôt que déplacer le texte.

## 3. Disposition des éléments 3D (ribs, poulet)
**Statut : ✅ Couvert dans la section 2 ci-dessus** (paragraphe "Ribs et
poulet")

## 4. Menu / Catalogue
**Statut : ⏳ Pas encore traité**

## 5. Écran de chargement à l'ouverture
**Statut : ⏳ Pas encore cadré** - nouvelle demande, comportement
(durée, déclencheur de fin, contenu affiché) à définir avant toute
implémentation.

## 6. Vérification performance device réel
**Statut : ⏳ À faire par Yannick** - test téléphone sur réseau local
(voir section 1, point ouvert). Résultat à consigner ici une fois fait.
