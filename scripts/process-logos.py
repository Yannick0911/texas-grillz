#!/usr/bin/env python3
"""
Traitement et détourage haute précision des logos officiels Texas Grillz.
- Logo 1: Élimination du faux damier JPEG extérieur et conservation du badge vectoriel.
- Logo 2: Élimination du fond noir avec décontamination des couleurs et alpha clean.
Export dans public/images/brand/.
"""

import os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

os.makedirs("public/images/brand", exist_ok=True)

def process_logo_1():
    print("Traitement du Logo 1 (texas-grillz-logo-1.jpeg)...")
    img = Image.open("raw-assets/texas-grillz-logo-1.jpeg").convert("RGBA")
    arr = np.array(img)
    h, w, _ = arr.shape

    # Détection du damier extérieur
    # Le damier a R, G, B > 140. La bordure foncée du logo a R, G, B < 80.
    # On fait un BFS/Flood-fill depuis les 4 bords pour marquer tout le fond extérieur.
    mask_bg = np.zeros((h, w), dtype=bool)
    visited = np.zeros((h, w), dtype=bool)
    queue = deque()

    # Initialiser la file avec tous les pixels des 4 bordures
    for y in range(h):
        for x in (0, w - 1):
            queue.append((y, x))
            visited[y, x] = True
    for x in range(w):
        for y in (0, h - 1):
            if not visited[y, x]:
                queue.append((y, x))
                visited[y, x] = True

    rgb = arr[:, :, :3]
    # Un pixel fait partie du fond s'il est clair (damier) ou grisâtre
    # max channel > 100 et min channel > 60 (le badge foncé est < 60)
    is_checker = (np.min(rgb, axis=-1) > 80) & (np.max(rgb, axis=-1) > 130)

    # Compléter avec une tolérance pour les artefacts de compression JPEG près du bord
    while queue:
        cy, cx = queue.popleft()
        # Si c'est du damier ou du bruit clair près du bord
        r, g, b = rgb[cy, cx]
        is_dark_badge = (r < 75) and (g < 75) and (b < 85)
        
        if not is_dark_badge:
            mask_bg[cy, cx] = True
            # Voisins 4-connectés
            for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                    visited[ny, nx] = True
                    nr, ng, nb = rgb[ny, nx]
                    if not ((nr < 75) and (ng < 75) and (nb < 85)):
                        queue.append((ny, nx))

    # Masque alpha : 0 pour le fond, 255 pour le badge
    alpha = np.where(mask_bg, 0, 255).astype(np.uint8)
    
    # Adoucissement très subtil (anti-aliasing) de 1px sur la bordure externe
    alpha_img = Image.fromarray(alpha, mode="L")
    alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(radius=0.7))
    alpha_smooth = np.array(alpha_img)
    # Rehausser le contraste pour garder le tranchant du badge
    alpha_smooth = np.clip((alpha_smooth.astype(float) - 80) / 100 * 255, 0, 255).astype(np.uint8)

    arr[:, :, 3] = alpha_smooth
    res = Image.fromarray(arr, mode="RGBA")
    
    # Rognage automatique de la boîte englobante transparente
    bbox = res.getbbox()
    if bbox:
        # Garder une marge de 10px
        pad = 12
        crop_box = (
            max(0, bbox[0] - pad),
            max(0, bbox[1] - pad),
            min(w, bbox[2] + pad),
            min(h, bbox[3] + pad)
        )
        res = res.crop(crop_box)

    output_path = "public/images/brand/texas-grillz-badge.png"
    res.save(output_path, "PNG", optimize=True)
    print(f"✓ Logo 1 enregistré avec succès dans {output_path} (taille {res.size})")


def process_logo_2():
    print("\nTraitement du Logo 2 (texas-grillz-logo-2.jpeg)...")
    img = Image.open("raw-assets/texas-grillz-logo-2.jpeg").convert("RGBA")
    arr = np.array(img)
    h, w, _ = arr.shape

    # Rognage des 2 pixels de bordure présentant un artefact JPEG grisâtre
    arr = arr[2:h-2, 2:w-2, :]
    h, w, _ = arr.shape

    rgb = arr[:, :, :3].astype(float)
    # Calcul de la luminance et intensité maximale
    max_c = np.max(rgb, axis=-1)
    
    # Le fond noir a max_c < 18 (bruit de compression JPEG)
    # Les détails fins démarrent au-dessus de 18
    # Courbe d'alpha progressive pour un détourage parfait sans frange noire
    alpha = np.zeros((h, w), dtype=float)
    
    # Zone noire pure
    t_low = 14.0
    t_high = 75.0
    
    # Transition douce entre 14 et 75
    mask_trans = (max_c >= t_low) & (max_c < t_high)
    alpha[mask_trans] = (max_c[mask_trans] - t_low) / (t_high - t_low) * 255.0
    alpha[max_c >= t_high] = 255.0
    
    # Décontamination des couleurs sur les pixels semi-transparents
    # pour éviter qu'ils ne paraissent assombris par le noir du fond
    alpha_norm = np.clip(alpha / 255.0, 1e-4, 1.0)[:, :, None]
    unmultiplied_rgb = np.clip(rgb / alpha_norm, 0, 255)
    
    arr[:, :, :3] = unmultiplied_rgb.astype(np.uint8)
    arr[:, :, 3] = np.clip(alpha, 0, 255).astype(np.uint8)
    
    res = Image.fromarray(arr, mode="RGBA")
    
    # Rognage automatique de la boîte englobante
    bbox = res.getbbox()
    if bbox:
        pad = 12
        crop_box = (
            max(0, bbox[0] - pad),
            max(0, bbox[1] - pad),
            min(w, bbox[2] + pad),
            min(h, bbox[3] + pad)
        )
        res = res.crop(crop_box)

    output_path = "public/images/brand/texas-grillz-emblem.png"
    res.save(output_path, "PNG", optimize=True)
    print(f"✓ Logo 2 enregistré avec succès dans {output_path} (taille {res.size})")

if __name__ == "__main__":
    process_logo_1()
    process_logo_2()
