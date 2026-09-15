import { chromium } from "playwright";

const ARTIFACT_DIR = "/home/sycy0911/.gemini/antigravity-ide/brain/b76e6b0f-d84c-4344-a7ad-e0a8ec582482";

async function verify() {
  console.log("=== VÉRIFICATION DU STACKING CONTEXT ET DU LAYOUT SANDWICH ACTE 4 ===");
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });

  await page.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 10000 });

  // Scroll réaliste jusqu'à l'Acte 4
  console.log("Scroll vers Acte 4...");
  while (true) {
    const scrollY = await page.evaluate(() => window.scrollY);
    if (scrollY >= 9650) break;
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(60);
  }

  // Attente de la chute du burger (1.5s)
  await page.waitForTimeout(2500);

  // Vérification informatique du stacking context et des layers
  const audit = await page.evaluate(() => {
    const header = document.querySelector("header");
    const climaxSection = document.querySelector('section[aria-label="Climax Burger 3D"]');
    const canvasWrapper = document.querySelector('[data-testid="climax-3d-canvas-wrapper"]');
    const textContent = document.querySelector('[data-testid="climax-text-content"]');
    const ctaButton = textContent?.querySelector('button[type="button"]:not([class*="rounded-full font-plex-mono text-[10px]"])');

    const headerRect = header?.getBoundingClientRect();
    const canvasRect = canvasWrapper?.getBoundingClientRect();

    // Tester si un point au milieu du Header (ex: le logo ou les liens) est bien le Header
    const elementAtHeader = headerRect ? document.elementFromPoint(headerRect.left + 50, headerRect.top + 20) : null;
    const isHeaderCovered = elementAtHeader ? !header?.contains(elementAtHeader) : false;

    return {
      header: {
        zIndex: header ? window.getComputedStyle(header).zIndex : null,
        position: header ? window.getComputedStyle(header).position : null,
        isolation: header ? window.getComputedStyle(header).isolation : null,
        bottom: headerRect?.bottom,
        isCoveredByCanvas: isHeaderCovered,
      },
      climaxSection: {
        zIndex: climaxSection ? window.getComputedStyle(climaxSection).zIndex : null,
      },
      layers: {
        canvasZIndex: canvasWrapper ? window.getComputedStyle(canvasWrapper).zIndex : null,
        textZIndex: textContent ? window.getComputedStyle(textContent).zIndex : null,
        ctaPointerEvents: ctaButton ? window.getComputedStyle(ctaButton).pointerEvents : null,
      },
      scrollY: window.scrollY,
    };
  });

  console.log("AUDIT RÉSULTATS :", JSON.stringify(audit, null, 2));

  if (audit.header.isCoveredByCanvas) {
    throw new Error("ERREUR: Le Header est masqué par un autre élément !");
  }

  await page.screenshot({ path: `${ARTIFACT_DIR}/verify-sandwich-acte4.png` });
  console.log("Capture d'écran sauvegardée : verify-sandwich-acte4.png");

  await browser.close();
  console.log("=== VÉRIFICATION PLAYWRIGHT RÉUSSIE AVEC SUCCÈS ===");
}

verify().catch((err) => {
  console.error("Échec vérification:", err);
  process.exit(1);
});

