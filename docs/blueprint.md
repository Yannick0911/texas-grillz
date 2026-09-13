# 🥩 MASTER BLUEPRINT & SPÉCIFICATION TECHNIQUE V2.0 : TEXAS GRILLZ $10,000 WEB EXPERIENCE

> **Document de Référence & Spécification Fonctionnelle Complète**
> *Intégration du catalogue métier, données opérationnelles d'Abidjan, charte visuelle 60-30-10 et architecture Next.js / GSAP.*

---

## 1. VISION GLOBALE & POSITIONNEMENT STRATÉGIQUE

### A. Le Diagnostic du Problème Actuel
Texas GrillZ est une enseigne incontournable de la grillade et du barbecue gourmet à Abidjan, forte d'une présence sur 5 succursales stratégiques (**Zone 4, Riviera Jardin, Yopougon, Deux-Plateaux, Cité des Arts**). Cependant, leur infrastructure digitale présente 3 goulots d'étranglement majeurs :
1. **Friction de commande (Menu Statique)** : Dépendance envers une plateforme tierce statique (**[ChicMenu Texas GrillZ](https://app.chicmenu.io/c/TE31071247)**) peu immersive et sans déclencheur d'achat immédiat.
2. **Évasion de marge (Commissions Tierces)** : Fuite des commandes vers des agrégateurs (**Glovo, Yango Deli**) prélevant des commissions élevées.
3. **Dispersion téléphonique** : Commandes gérées par appels téléphoniques directs et messages non structurés sur leurs réseaux sociaux (**[Facebook Texas GrillZ](https://www.facebook.com/p/Texas-GrillZ-100068946285002/)** et **[Instagram @texasgrillz](https://www.instagram.com/texasgrillz/)**).

### B. La Solution : Le "Cyber-Steakhouse Ivoirien"
Un site propriétaire haut de gamme sous **Next.js / GSAP / WebGL** qui :
* **Déclenche l'Effet Waouh en 17-50 ms** grâce au *Frame Scrubbing 15 FPS* et aux shaders de braise réactifs.
* **Centralise et Dispatch** automatiquement les commandes formatées vers les comptes WhatsApp spécifiques de chaque commune.
* **Intègre les paiements Mobile Money locaux** (Wave, Orange Money, MTN MoMo, Djamo) en conformité avec les règles du `saas-starter-kit`.

---

## 2. DONNÉES OPÉRATIONNELLES & CATALOGUE MÉTIER DE TEXAS GRILLZ

Cette section regroupe **toutes les informations réelles et utiles** devant figurer explicitement sur le site web.

### A. Fiche d'Identité & Contact
* **Nom Commercial** : Texas GrillZ Abidjan
* **Slogan / Accroche** : *"La Véritable Braise d'Abidjan. L'Excellence du Grill Gourmet."*
* **Canaux Officiels** :
  * **Instagram** : `@texasgrillz` (`https://www.instagram.com/texasgrillz/`)
  * **Facebook** : `Texas GrillZ` (`https://www.facebook.com/p/Texas-GrillZ-100068946285002/`)
  * **Menu QR Code Actuel** : `https://app.chicmenu.io/c/TE31071247`
* **Horaires de Service** :
  * Lundi au Dimanche : **11h00 – 00h00** (Service continu)
  * Service Nocturne (Vendredi & Samedi) : Jusqu'à **02h00 du matin**

### B. Répertoire des 5 Succursales & Zones de Livraison (Abidjan)

| Succursale | Zone géographique couverte | Contact WhatsApp / Commande | Spécificité & Ambiance |
| :--- | :--- | :--- | :--- |
| **Zone 4 (Marcory)** | Bietry, Zone 4C, Treichville, Koumassi | Direct WhatsApp Zone 4 | Steakhouse & Lounge, terrasse extérieure. |
| **Riviera Jardin (Cocody)** | Riviera 1, 2, 3, 4, Palmeraie, Faya, M'Badon | Direct WhatsApp Riviera | Service Express & Vente à emporter famille. |
| **Deux-Plateaux (Cocody)** | Vallon, Les Perles, Aghien, ENA, Dansoman | Direct WhatsApp 2 Plateaux | Cadres, business lunches & livraisons bureau. |
| **Yopougon** | Maroc, Niangon, Selmer, Bel Air, Toit Rouge | Direct WhatsApp Yopougon | Ambiance braise festive & portions géantes. |
| **Cité des Arts (Cocody)** | Plateau, Cité des Arts, Mermoz, Cocody Centre | Direct WhatsApp Cité Arts | Proximité étudiants, jeunes professionnels. |

### C. Catalogue du Menu Interactif (Plats, Ingrédients & Tarifs FCFA)

#### 1. Grillades & Barbecue Signature (Feu de Bois Traditionnel)
* **Poulet Braisé Texas (Demi / Entier)** – *3,500 FCFA / 6,500 FCFA*
  * *Description* : Poulet fermier mariné 24h aux épices fumées Texas, grillé à la flamme vive. Peau croustillante, chair juteuse.
* **Travers de Porc Fumé (Pork Ribs BBQ)** – *7,500 FCFA*
  * *Description* : Ribs cuits à basse température, caramélisés à la sauce barbecue miel-piment.
* **Côtelettes d'Agneau Braisées (4 pièces)** – *8,000 FCFA*
  * *Description* : Côtelettes d'agneau fraîches, marinées au thym sauvage et ail écrasé, saisies à la braise.
* **Poisson Capitaine Braisé (Portion individuelle / Familiale)** – *6,000 FCFA / 11,000 FCFA*
  * *Description* : Capitaine frais de la lagune, incisé et garni de condiments frais, braisé au charbon de bois.
* **Brochettes Géantes de Bœuf (3 pièces)** – *4,500 FCFA*
  * *Description* : Filet de bœuf tendre interfolié de poivrons et oignons doux, grillé à la perfection.

#### 2. Texas Gourmet Burgers (Pains Briochés Artisanaux)
* **Texas Monster Burger (Le Hit 3D)** – *6,500 FCFA*
  * *Description* : Double steak de bœuf braisé 180g, cheddar fondu coulant, bacon croustillant, oignons caramélisés, sauce barbecue fumée maison.
* **Smokey BBQ Cheese Burger** – *4,500 FCFA*
  * *Description* : Steak haché braisé, double cheddar, cornichons maison, sauce burger crémeuse.
* **Chicken Braisé Burger** – *4,000 FCFA*
  * *Description* : Filet de poulet mariné grillé sur la braise, salade coleslaw croquante, sauce miel-moutarde.

#### 3. Accompagnements Authentiques Ivoiriens & Modernes
* **Alloco Banane Mûre Dorée** – *1,500 FCFA* (Bananes plantains mûres frites à l'huile fraîche).
* **Attiéké Traditionnel Premium** – *1,000 FCFA* (Semoule de manioc cuite à la vapeur, légèrement acidulée).
* **Frites Maison Croustillantes** – *1,500 FCFA* (Pommes de terre fraîches découpées façon bistrot).
* **Frites de Patate Douce** – *2,000 FCFA* (Patates douces locales frites, saupoudrées de sel de mer).
* **Riz Gras Cuisiné aux Épices Texas** – *1,500 FCFA* (Riz parfumé mijoté dans le jus de cuisson des viandes).

#### 4. Sauces Maison & Niveau de Piment (Sélecteur UI)
* **Sauce Piment Vert Braise** (Piment vert, ail, gingembre – Niveau *Intense*).
* **Sauce BBQ Texas Originale** (Douce, fumée et légèrement sucrée).
* **Sauce Mayonnaise Épicée / Sauce Ail-Herbes** (Onctueuse et fraîche).

#### 5. Boissons & Rafraîchissements
* **Jus Naturels Ivoiriens (50cl)** – *1,000 FCFA* : Bissap rouge à la menthe, Gnamankoudji (Gingembre frais), Jus de Bouye (Pain de singe/Baobab).
* **Sodas (33cl)** – *1,000 FCFA* : Coca-Cola, Fanta Orange, Sprite, Schweppes Tonic.
* **Eau Minérale Awa (1.5L)** – *1,000 FCFA*.
* **Bières Locales & Importées (33cl)** – *1,500 FCFA* : Bock Solibra, Heineken, Desperados.

---

## 3. CHARTE GRAPHIQUE COMPLÈTE & DESIGN SYSTEM

### A. Univers Visuel & Palette Règle 60-30-10

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        PALETTE VISUELLE 60-30-10                        │
├──────────────────────────┬──────────────────────────┬───────────────────┤
│   60% DOMINANTE (DARK)   │  30% SECONDAIRE (MÉTAL)  │ 10% ACCENT BRAISE │
│                          │                          │                   │
│ #0B0B0C - Noir Charbon   │ #1E1C1A - Acier Brossé   │ #FF4500 - Orange  │
│ #141312 - Bois Fumé      │ #2D2926 - Grille Inox    │ #E65100 - Or Brûlé│
└──────────────────────────┴──────────────────────────┴───────────────────┘
```

* **60% Couleurs Dominantes** : Noir Charbon (`#0B0B0C`) et Bois Fumé (`#141312`) pour l'arrière-plan et l'isolement du contenu.
* **30% Couleurs Secondaires** : Acier Brossé (`#1E1C1A`) et Bordures Grille (`#2D2926`) pour le rembourrage des cartes bento et séparateurs.
* **10% Couleur d'Accent Braise** : Orange Braise (`#FF4500`) et Or Brûlé (`#E65100`) **réservés exclusivement** aux boutons d'action (CTA), étiquettes de prix et curseur interactif.

### B. Typographie Anti-Slop
* **Titres H1 / H2** : **Clash Display** (Bold / Variable) – Identité brute et percutante.
* **Sous-titres & Badges** : **Space Grotesque** – Lisibilité moderne.
* **Textes UI, Menu & Prix** : **Satoshi** ou **IBM Plex Mono** – Clarté parfaite pour la consultation des prix en FCFA.

---

## 4. LES 5 EFFETS "WAOUH" & SPÉCIFICATION TECHNIQUE

1. **Effet 1 : Le Burger Éclaté (*Exploded View*) 15 FPS**
   * Séquence de 45 images JPEG dans `/public/sequence-burger/` contrôlée par GSAP `ScrollTrigger` sur un composant Next.js `<canvas>`.
2. **Effet 2 : Le Grill Virtuel WebGL**
   * Arrière-plan dynamique de particules de braise orangées attirées magnétiquement par le curseur de la souris.
3. **Effet 3 : Transition "Du Grill à l'Assiette"**
   * Arrière-plan vidéo montrant la viande crépritant sur la grille, se transformant au défilement en assiette dressée.
4. **Effet 4 : Typographie Cinétique de Feu**
   * Masque textuel CSS sur le titre H1 (*"LA BRAISE D'ABIDJAN"*) révélant une vidéo de braise en boucle à l'intérieur des lettres.
5. **Effet 5 : Micro-interactions & Curseur "Marque au Fer Rouge"**
   * Curseur circulaire incandescent s'aimantant aux boutons CTA avec un flash lumineux orange.

---

## 5. FUNNEL DE COMMANDE & DISPATCHING WHATSAPP ABIDJAN

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     MODULE DE DISPATCHING ABIDJAN                       │
├─────────────────────────────────────────────────────────────────────────┤
│  [1. SÉLECTION SUCCURSALE]                                              │
│  ○ Zone 4  ○ Riviera Jardin  ○ Yopougon  ○ Deux-Plateaux  ○ Cité Arts  │
├─────────────────────────────────────────────────────────────────────────┤
│  [2. PANIER DYNAMIQUE]                                                  │
│  - 1x Texas Monster Burger (Cuisson à point) ......... 6,500 FCFA       │
│  - 1x Portion Alloco Banane Mûre .................... 1,500 FCFA       │
│  - 1x Jus de Bissap Maison Glacé ..................... 1,000 FCFA       │
├─────────────────────────────────────────────────────────────────────────┤
│  [3. ACTION DISPATCH]                                                   │
│  ► [ TRANSMETTRE LA COMMANDE VIA WHATSAPP ]                            │
│  ► [ PAIEMENT MOBILE MONEY INSTANTANÉ ] (Wave / Orange / MTN / Djamo)   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Formatage Automatique du Message WhatsApp :

```text
🔥 *NOUVELLE COMMANDE TEXAS GRILLZ - SUCCURSALE RIVIERA JARDIN* 🔥
----------------------------------------
👤 *Client* : [Nom du Client]
📞 *Téléphone* : [Numéro]
📍 *Lieu de livraison* : Riviera 3, Synthèse (Précisions...)

📋 *RÉCAPITULATIF DU PANIER* :
• 1x Texas Monster Burger (6,500 FCFA)
• 1x Portion Alloco (1,500 FCFA)
• 1x Jus de Bissap Glacé (1,000 FCFA)

💰 *TOTAL COMMANDE* : 9,000 FCFA
💳 *Mode de Règlement* : Wave / Mobile Money à la livraison
----------------------------------------
⚡ *Commande transmise depuis le site officiel Texas GrillZ*
```

---

## 6. INTÉGRATION PAIEMENT MOBILE MONEY & SÉCURITÉ (saas-starter-kit)

* **Modes de Règlement supportés** :
  * **Wave Côte d'Ivoire** (QR Code direct / Transfert 0% frais).
  * **Orange Money** (`#144*...#`).
  * **MTN MoMo** (`*133#`).
  * **Djamo** / Carte VISA & Mastercard.
  * **Espèces à la livraison**.
* **Sécurité & Conformité** : Conformité ARTCI (Côte d'Ivoire), RGPD, audits `gitleaks` et sécurité OWASP pour la protection des données clients.

---

## 7. FEUILLE DE ROUTE & MATRICE D'EXÉCUTION

| Phase | Action / Tâche | Responsable | Outil / Instruction |
| :--- | :--- | :--- | :--- |
| **1. Ingestion Blueprint** | Chargement de `TEXAS_BLUEPRINT.json` et extraction des styles Awwwards. | **Claude Code** | Commande Firecrawl API + Playwright V2. |
| **2. Production Média 3D** | Génération des visuels du Burger Éclaté et séquence vidéo. | **Yannick + Google AI Pro** | Whisk/Nano Banana ──► Google Flow ──► EaseGIF (15 FPS). |
| **3. Setup Workspace** | Configuration du projet Next.js avec le `saas-starter-kit`. | **Claude Code** | `mkdir texas-grillz-poc && cp -r ~/saas-starter-kit/.agents .` |
| **4. Integration Menu UI** | Création des cartes bento avec tarifs FCFA et sélecteur de piment. | **Claude Code** | Composants React + Tailwind CSS avec Clash Display / Satoshi. |
| **5. Dispatching WhatsApp** | Implémentation du sélecteur à 5 succursales et formatage de message. | **Claude Code** | Composant `AbidjanDispatchModal.tsx`. |
| **6. Assurance QA** | Test responsive mobile et performance de défilement. | **TestSprite MCP** | Tests automatisés autonomes sous Antigravity. |
| **7. Déploiement & Pitch** | Déploiement live 1-click et envoi de la vidéo Loom à Texas GrillZ. | **Hostinger MCP + Yannick** | Envoi du PoC via Instagram DM / WhatsApp Direction. |
