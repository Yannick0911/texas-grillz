# PROJECT_STATUS.md - Texas GrillZ

Type de projet : vitrine premium (maquette de démonstration, POC commercial).

## Stack et décisions clés
- Next 16.3 (Turbopack), React 19.2, Tailwind 4, GSAP 3.15 + ScrollTrigger, Lenis, R3F 9 / drei 10 / three 0.186, npm.
- Branche de travail : `experiment/awwwards-reboot` (refonte « plan-séquence » démarrée après `e2e3574`). `main` et `feature/*` ne sont pas à jour.
- Port de dev 3001 (`next dev -H 127.0.0.1 -p 3001`), inscrit dans `~/dev/PORTS.md`.
- `SITE_MODE` (`.env.example`) : `demo` par défaut (noindex, robots `Disallow: /`, badge et ligne « Maquette de démonstration » visibles) ; `production` les retire. `NEXT_PUBLIC_SITE_URL` alimente `metadataBase` (défaut `http://localhost:3001`).
- 3D : `components/three/ClimaxScene3D.tsx` n'est chargé que via `next/dynamic` quand `useExperienceEnabled()` (`lib/capabilities.ts`) est vrai : largeur ≥ 900 px, pointeur fin, sans reduced-motion, WebGL matériel (sondé seulement sur bureau). Sinon : posters 2D. Même logique (`useRichMotion`, sans WebGL) pour les 45 frames du hero, la vidéo braise et les braises animées.
- Mouvement : garde unique `lib/motion.ts` + bloc CSS global ; jetons de mouvement `lib/motion-tokens.ts`.
- Contact : `lib/contact.ts` (`waHref`, `telHref`, `mailtoHref`) ; cible absente → message de démo, jamais de `wa.me` sans destinataire.

## État actuel
- 82 tests verts (`npm test`), `npm run typecheck` propre, `eslint` 0 erreur (1 avertissement préexistant `exhaustive-deps` dans `CartContext`).
- Accueil : hero (poster immédiat + CTA « Commander » → `#menu`), récit braise, menu signature horizontal, 3 incontournables (3D sur bureau, posters sur mobile), chef, carte des 5 succursales, pied de page (Instagram et Facebook officiels du blueprint). 404 française.
- Panier → modale : succursale, nom, téléphone valide et lieu obligatoires ; sans numéro de succursale, affiche le message WhatsApp composé et « En version finale, ce bouton ouvrira la commande WhatsApp de la succursale ».
- Prix des best-sellers lus dans `lib/data/menu.ts` (`unitPriceOf` unique).

## Effets livrés
- Hero : burger éclaté en 45 frames scrubbées + annotations (bureau) ; poster statique sur mobile.
- Révélation circulaire puis switcher 3D des 3 best-sellers (bureau) ; fondu de posters sur mobile.
- Menu horizontal en coverflow épinglé ; découpe « lame » du chef ; carte d'Abidjan interactive.

## Effets envisagés et écartés, et pourquoi
- Loader « allumage du foyer » supprimé : bloquait l'affichage 2,7 à 3,9 s (règle 40 : pas de préchargeur > 1,5 s, LCP).
- 3D, frames, vidéo et halo pulsé sur mobile : retirés (budgets R5, zéro WebGL à 390 px).
- Filtres `blur` géants et `backdrop-filter` : remplacés par des dégradés (coût de repeinture au défilement).

## En cours
- Rien. Prêt pour validation utilisateur et démonstration commerciale.

## Bloquant / en attente d'une décision utilisateur
- Numéros WhatsApp des 5 succursales (ou numéro POC unique) : non fournis, rien n'est inventé.
- Contenu illustratif signalé (P8), à remplacer après signature : prix, noms et descriptions de plats, « Chef Maxwell » et sa photo (IA), horaires, zones, slogan, images IA (C2PA Google), 3 GLB Tripo, emblème provisoire. Mention « Wave / Mobile Money à la livraison » du message WhatsApp conservée comme illustration (paiement = V2).
- Adresses et liens d'itinéraire des succursales : aucune source.
- Burger GLB 2,3 Mo (> 2 Mo) : compression à valider (voir rapport correcteur).

## Dette technique
- `CartContext` : `useMemo` sans `totalPrice`/`totalQuantity` en dépendances (fonctions recréées à chaque rendu).
- Modale : pas de piège de focus complet ni de verrouillage du défilement de fond ; boutons +/- de quantité < 44 px.
- i18n partielle : plusieurs `aria-label` et textes de sections restent en français en mode EN.
- Space Grotesk chargée mais inutilisée ; `--color-accent-gold` inutilisé.
- Safari/iOS jamais vérifiés (`mask-image`, `clip-path`, `-webkit-text-stroke`).
- `scripts/verify-*.mjs` : scripts Playwright de l'ancienne itération, non maintenus.

## Dernière session
2026-10-28 :
- Auto-hébergement local des polices `Clash Display` (variable 200-700) et `Satoshi` (variable 300-900) via `next/font/local` dans `app/fonts/` (71 Ko total, zéro dépendance réseau CDN).
- Suppression des appels externes `api.fontshare.com` dans `app/layout.tsx`.
- Génération du `favicon.ico` raster multi-tailles (16, 32, 48 px) dans `public/favicon.ico` et `app/favicon.ico`.
- Stabilisation de la suite Vitest (`vitest.config.mts`) avec `fileParallelism: false` pour prévenir tout gel mémoire OOM sur machine multi-cœurs.
- Liens directs de retour et ancres `/#menu` et `/#succursales` ajoutés sur `app/not-found.tsx`.
- Validation complète : `typecheck` (0 erreur), suite de tests (82/82 au vert en 18s).

