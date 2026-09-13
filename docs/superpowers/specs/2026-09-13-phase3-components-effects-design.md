# Phase 3 — Composants, catalogue, dispatch WhatsApp et 3 effets visuels

## Contexte

Phases 1-2 terminées : scaffold Next.js 16.3.5 / React 19.2.8 / Tailwind v4 (App
Router, `create-next-app` par défaut, non modifié), assets traités en place
(`public/sequence-burger/burger_001.jpg`–`burger_045.jpg`,
`public/loop-braise.mp4`, `public/images/menu/*`,
`public/images/grill-to-plate/*`). `components/` et `lib/` sont vides.

Ce spec couvre la Phase 3 : construction des composants, de la couche de
données, de l'i18n FR/EN, du module de commande WhatsApp, et des 3 effets
visuels, sur la base de `docs/brief.md`, `docs/blueprint.md` et du prompt
Phase 3 fourni par l'utilisateur. Décisions validées par l'utilisateur
(session du 2026-09-13) :

1. **Commande WhatsApp = panier dynamique complet**, pas un simple lien par
   succursale : sélection succursale + panier (ajout/quantité/suppression) +
   message WhatsApp auto-formaté façon `blueprint.md` section 5.
2. **Catalogue complet** : toutes les catégories du blueprint (grillades,
   burgers, accompagnements, sauces, boissons), pas seulement les 3 plats
   photographiés.
3. **Typographie** : Clash Display et Satoshi sont chargées via la CDN
   Fontshare (`api.fontshare.com/v2/css`), pas de téléchargement de fichiers
   ni de substitut — voir section dédiée ci-dessous.

Décisions déjà actées par le prompt (rappel, non re-discutées) :

- Aucune intégration de paiement réel (Wave/Orange/MTN/Djamo) — le message
  WhatsApp peut mentionner "Mobile Money à la livraison" comme texte
  informatif, ce n'est pas une intégration.
- Numéros WhatsApp réels non fournis → `PHONE_PLACEHOLDER` centralisé dans
  `lib/data/succursales.ts`, pas de numéro inventé.
- Logo temporaire = wordmark typographique dans `Logo.tsx`.
- i18n V1 = dictionnaire + contexte React pour toggle FR/EN, pas de routing
  par préfixe de locale.
- Effets WebGL particules (Blueprint effet 2) et curseur "marque au fer
  rouge" (Blueprint effet 5) sont **hors scope V1** — seuls les 3 effets
  listés dans le prompt Phase 3 (burger éclaté, masque braise sur H1,
  crossfade grill→assiette) sont construits.

## Architecture des fichiers

```
lib/
  data/
    menu.ts            # catalogue typé (5 catégories, prix FCFA, bilingue)
    succursales.ts      # 5 succursales + PHONE_PLACEHOLDER
  i18n/
    dictionary.ts       # clés UI FR/EN
    LanguageContext.tsx # provider + hook useLanguage(), toggle FR/EN
  cart/
    CartContext.tsx     # provider + hook useCart(), state panier + succursale
    formatOrderMessage.ts # construit le texte WhatsApp depuis panier+succursale+coordonnées

components/
  Logo.tsx
  layout/
    Header.tsx          # nav, Logo, LanguageToggle, bouton panier (badge count)
    Footer.tsx           # horaires, réseaux sociaux, liens succursales
  sections/
    Hero.tsx
    BurgerExplosion.tsx  # Effet 1 : canvas + ScrollTrigger, 45 frames
    BraiseTitle.tsx      # Effet 2 : H1 masqué par loop-braise.mp4
    Catalogue.tsx        # grille par catégorie, cartes photo (3 hero) + texte
    GrillToPlate.tsx     # Effet 3 : crossfade scrollé grill→assiette
    Succursales.tsx      # 5 cartes, CTA "Commander" → ouvre AbidjanDispatchModal
  order/
    AbidjanDispatchModal.tsx # sélecteur succursale + panier + coordonnées + dispatch
    CartButton.tsx            # bouton flottant/header, badge quantité
  ui/
    LanguageToggle.tsx
```

## Couche de données

`lib/data/menu.ts` :

```ts
export type MenuCategory =
  | "grillades" | "burgers" | "accompagnements" | "sauces" | "boissons";

export interface PriceVariant {
  label: { fr: string; en: string }; // ex. "Demi" / "Half"
  price: number; // FCFA
}

export interface MenuItem {
  id: string;
  category: MenuCategory;
  name: { fr: string; en: string };
  description: { fr: string; en: string };
  price: number | PriceVariant[];
  image?: string; // chemin public/images/menu/*, uniquement les 3 plats hero
}
```

Les 3 items avec `image` défini (Texas Monster Burger, Smokey BBQ Ribs,
Poulet Braisé) sont rendus en carte photo dans `Catalogue.tsx` ; le reste en
carte texte + prix. Les sauces (catégorie `sauces`) n'ont pas de prix propre
dans le blueprint — elles sont un sélecteur d'accompagnement, pas une ligne de
commande indépendante ; elles sont affichées en `Catalogue.tsx` comme
information (liste descriptive) mais **ne sont pas ajoutables au panier**
comme item séparé, faute de prix dans les docs sources (évite d'inventer un
prix).

`lib/data/succursales.ts` :

```ts
export const PHONE_PLACEHOLDER = "PHONE_PLACEHOLDER"; // à remplacer avant prod

export interface Succursale {
  id: string;
  name: string;
  zonesCovered: string[];
  whatsappPhone: string; // = PHONE_PLACEHOLDER pour les 5 en V1
  ambiance: { fr: string; en: string };
}
```

## Panier et dispatch WhatsApp

`CartContext` expose : `items: CartItem[]` (`{ itemId, quantity }`),
`addItem`, `removeItem`, `updateQuantity`, `clearCart`,
`selectedSuccursaleId`, `setSuccursale`.

`AbidjanDispatchModal.tsx` : ouvert depuis `CartButton` (header, badge =
somme des quantités). Contenu :
1. Sélecteur des 5 succursales (radio/boutons).
2. Liste du panier : nom, prix unitaire, quantité (+/-), sous-total, total.
3. Champs texte optionnels Nom / Téléphone / Lieu de livraison (repris tels
   quels dans le message ; s'ils sont vides, le message affiche "Non
   renseigné — à préciser sur WhatsApp" plutôt que de laisser le placeholder
   littéral `[Nom du Client]`).
4. Bouton "Transmettre la commande via WhatsApp" → `formatOrderMessage()`
   construit le texte (même structure que le template de `blueprint.md`
   section 5), `encodeURIComponent`, ouverture de
   `https://wa.me/${succursale.whatsappPhone}?text=${message}` dans un nouvel
   onglet. Pas de vidage automatique du panier après ouverture (l'utilisateur
   n'a pas forcément confirmé l'envoi côté WhatsApp) — un bouton "Vider le
   panier" séparé reste disponible.
5. Bouton désactivé si panier vide ou aucune succursale sélectionnée.

Le panier est ajouté depuis `Catalogue.tsx` (bouton "+" par plat ayant un
prix simple ; pour les plats à variantes de prix, un petit sélecteur de
variante avant ajout).

## i18n

`LanguageContext` : état `"fr" | "en"` en mémoire (pas de persistance
cross-session requise pour cette V1, `localStorage` en confort seulement),
`dictionary.ts` fournit les clés UI (nav, boutons, labels de section, textes
du panier). Le contenu métier (menu, succursales) est déjà bilingue via les
objets `{ fr, en }` de la couche de données — pas de duplication de clés.

## Typographie

Toutes les polices du blueprint sont chargées, aucun substitut :

- **Titres H1/H2** : **Clash Display** via Fontshare CDN.
- **Texte courant** (corps, paragraphes) : **Satoshi** via Fontshare CDN.
- **Sous-titres/badges** : **Space Grotesque** via `next/font/google` (déjà
  conforme, inchangé).
- **UI/menu/prix** : **IBM Plex Mono** via `next/font/google` (déjà
  conforme, inchangé).

Clash Display et Satoshi ne sont pas disponibles via `next/font/google` (pas
sur Google Fonts) ; elles sont chargées via la CDN de Fontshare, au même
principe qu'un import Google Fonts classique, sans téléchargement ni
self-hosting de fichiers.

Poids vérifiés disponibles auprès de l'API (`api.fontshare.com/v2/css`) :
- Clash Display : 200, 300, 400, 500, 600, 700.
- Satoshi : 300, 400, 500, 700, 900.

**Contrainte technique vérifiée** : l'API Fontshare n'honore qu'un seul
paramètre `f[]` par requête — combiner deux familles dans une même URL
(`f[]=clash-display@...&f[]=satoshi@...`) ne renvoie que la première. Il
faut donc **deux imports CSS séparés**, un par famille :

```
https://api.fontshare.com/v2/css?f[]=clash-display@200,400,500,600,700&display=swap
https://api.fontshare.com/v2/css?f[]=satoshi@300,400,500,700,900&display=swap
```

Chargés via deux `<link rel="stylesheet">` dans le `<head>` de
`app/layout.tsx` (avec un `<link rel="preconnect" href="https://api.fontshare.com">`
en amont pour limiter la latence), puis appliqués via des classes
utilitaires Tailwind (`font-clash`, `font-satoshi`) définies dans
`app/globals.css` (`@theme` avec `--font-clash: 'Clash Display', sans-serif;`
et `--font-satoshi: 'Satoshi', sans-serif;`), sur le même principe que
`--font-space-grotesque`/`--font-plex-mono` exposées par `next/font/google`.

## Effets visuels (GSAP + `@gsap/react`)

1. **BurgerExplosion** : préchargement progressif des 45 frames (pas de
   blocage du premier paint — chargement différé après mount), canvas
   `width/height` = dimensions natives des frames, `useGSAP` avec un objet
   proxy `{ frame: 1 }` animé par un tween scrubbed sur `ScrollTrigger`
   (`scrub: true`), `onUpdate` redessine la frame courante sur le canvas.
   Fallback `<img>` (dernière frame) si `prefers-reduced-motion` ou si le
   canvas 2D n'est pas supporté.
2. **BraiseTitle** : `<video autoplay muted loop playsinline>` en fond de
   H1, masqué via `background-clip: text` (fallback masque SVG si le rendu
   avec la police retenue n'est pas net). Si `prefers-reduced-motion` : pas
   d'autoplay vidéo, poster statique (une frame extraite de
   `loop-braise.mp4`) affiché à la place.
3. **GrillToPlate** : deux `<img>` superposées (`grill-state.jpg` /
   `plated-state.jpg`), opacité de la seconde pilotée par un tween GSAP
   scrubbed sur `ScrollTrigger` pendant le pin de la section. Si
   `prefers-reduced-motion` : pas de scrub, affichage direct de
   `plated-state.jpg` (état final).

## Tests

Vitest + React Testing Library :
- Rendu de base de chaque section (`Hero`, `Catalogue`, `Succursales`,
  `Header`, `Footer`, `Logo`).
- Forme des données : chaque `MenuItem`/`Succursale` a les champs requis,
  au moins un item par catégorie, les 3 items avec `image` existent bien
  dans `public/images/menu/`.
- `CartContext` : add/remove/updateQuantity/clearCart, calcul du total.
- `formatOrderMessage()` : snapshot texte pour un panier + succursale
  d'exemple, vérifie l'absence de placeholder littéral `[Nom du Client]`
  quand les champs sont vides.

Pas d'e2e complet (hors scope V1, conforme au prompt).

## Conditions d'arrêt (rappel du prompt, inchangées)

- Aucune intégration de paiement réel.
- Arrêt si une info critique (prix/plat/adresse) manque des deux docs
  sources — non rencontré : le blueprint couvre prix et adresses pour tout
  le catalogue et les 5 succursales.
- Aucun `git push`.
