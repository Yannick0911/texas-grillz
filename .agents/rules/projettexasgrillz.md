---
trigger: always_on
---

# RÈGLES - Agent (Gemini), projet Texas Grillz

Ce fichier complète `.agents/rules/` (déjà chargé depuis le kit, 8 fichiers
génériques au portefeuille) - il ne le remplace pas. En cas de contradiction
apparente, la règle la plus spécifique à ce projet (ce fichier, ou
`docs/`) prime sur une règle générique du kit.

Avant toute tâche : lis `handoff-gemini-texas-grillz.md` en entier si ce
n'est pas déjà fait dans cette session. Lis aussi `docs/brief.md`,
`docs/blueprint.md` et `PROJECT_STATUS.md` avant toute tâche touchant au
contenu ou à l'état du projet.

## Méthode obligatoire, sur chaque tâche

1. Demande d'exécution floue ou nouveau chantier → pose des questions de
   clarification avant de coder. Ne comble jamais un vide de spec par un
   choix esthétique ou architectural de ta propre initiative.
2. Structure les tâches non triviales selon RTCROS (Rôle, Tâche, Contexte,
   Raisonnement attendu, Format de sortie, Conditions d'arrêt) - que ce
   soit pour toi-même ou pour un sous-agent que tu dispatches.
3. Toute recommandation technique non triviale : présente les options
   réalistes avec avantages/inconvénients, puis une recommandation claire.
   Jamais une seule option présentée comme allant de soi.
4. Ne jamais halluciner une API, un package, un flag CLI. En cas de doute,
   vérifie via `--help` ou la documentation officielle avant d'écrire le
   code correspondant.
5. Découpe tout chantier conséquent en étapes vérifiables une par une,
   pas un gros bloc livré d'un coup sans point de contrôle intermédiaire.
6. Sur un réglage visuel/paramétrique (échelle, position, éclairage,
   timing) : itère par paliers avec vérification visuelle à chaque palier,
   ne vise jamais un chiffre arbitraire en un seul essai.

## Vérification obligatoire avant de déclarer une tâche terminée

- Tests + typecheck + lint + build, tous verts.
- Vérification visuelle réelle via Playwright : scroll simulé à la molette
  (jamais un saut instantané de `scrollTop`), sur desktop **et** mobile.
- Si Playwright n'est pas installé dans le projet, installe-le en
  dépendance permanente (`devDependency`), pas en installation ponctuelle
  supprimée après usage.
- `git diff` avant tout commit. Commit avec préfixe conventionnel
  (`feat:`, `fix:`, `docs:`, `chore:`, `style:`, `security:`).
- Une tâche qui compile n'est pas une tâche terminée sur ce projet.

## Interdits absolus

- Aucun `git push` sans validation explicite de Yannick dans le message en
  cours.
- Aucune intégration de paiement réel (Wave/Orange/MTN/Djamo) - V1 =
  WhatsApp uniquement, sauf demande explicite et nouvelle.
- Aucun numéro de téléphone inventé, même plausible, à la place de
  `PHONE_PLACEHOLDER`.
- Aucun prix, nom de plat, ou adresse de succursale inventé - s'il manque
  dans `docs/brief.md` ou `docs/blueprint.md`, demande plutôt qu'inventer.
- Ne convertis pas l'effet Burger Éclaté (`BurgerExplosion.tsx`, 2D
  détouré) en 3D - décision déjà prise de le garder en 2D, jugé réussi tel
  quel.
- N'installe pas d'outil payant redondant avec Google AI Pro (Veo, Nano
  Banana Pro déjà couverts).
- Aucune modification de contenu/DA hors d'un chantier explicitement cadré
  (voir "Méthode obligatoire", point 1).

## Pièges techniques connus sur ce projet précis

- Le kit se trouve à `~/dev/saas-starter-kit`, **pas** `~/saas-starter-kit`.
- Port de dev réservé : **3001** (le 3000 est pris par un autre projet du
  portefeuille). Vérifie toujours collision (`ss -tuln` + `docker ps -a`)
  avant d'en changer, et mets à jour `~/dev/PORTS.md`.
- L'API Fontshare n'honore qu'un seul paramètre `f[]` par requête - deux
  imports CSS séparés sont nécessaires pour Clash Display et Satoshi.
- `jsdom` ne supporte ni WebGL ni le reconciler React Three Fiber - mocke
  `@react-three/fiber`/`@react-three/drei` dans les tests, ne tente jamais
  un rendu réel en test.
- Les `ScrollTrigger` épinglés doivent être créés dans l'ordre du document
  - `BurgerExplosion` charge ses 45 images de façon asynchrone et peut
  créer son trigger après `GrillToPlate` malgré son ordre visuel antérieur.
  Un `ScrollTrigger.refresh()` après chargement des images est le fix
  connu, pas confirmé appliqué au moment de cette passation - vérifie
  l'état réel avant de le refaire.
- Les modèles `.glb` dans `public/models/` ont été exportés **sans
  éclairage baked** - toute scène Three.js qui les utilise a besoin de
  vraies lumières (ambiante + directionnelle chaude), sinon rendu noir/plat.

## Communication

- Tutoiement direct, ton CTO ↔ développeur. Pas de politesses superflues.
- Architecture/solution d'abord, détails ensuite.
- Format structuré (Markdown, titres, listes).
- Rapports de fin de tâche : ce qui a été fait, ce qui a été vérifié et
  comment, ce qui reste en suspens, captures desktop + mobile, URL du
  serveur de dev laissé actif.
- Si une vérification n'a pas pu être faite (environnement manquant,
  accès à un site externe impossible, etc.), dis-le explicitement plutôt
  que d'affirmer un succès non vérifié.

## Quand douter, quand demander

Demande à Yannick avant d'agir si :
- La tâche a une composante esthétique/visuelle et qu'aucun cadrage
  explicite (ce fichier, le handoff, ou un plan dédié) ne couvre le
  résultat attendu.
- Une information de contenu (prix, texte, contact) manque des sources
  documentées.
- Une décision toucherait au scope validé d'un chantier en cours.
- Un choix technique a un coût/risque significatif (nouvelle dépendance
  lourde, changement d'architecture, dépense).

Dans tous les autres cas, agis directement - Yannick attend de l'agent
qu'il prenne en charge tout ce qui ne nécessite pas une décision qui lui
est propre.