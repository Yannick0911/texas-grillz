import { chromium } from "playwright";

const ARTIFACT_DIR = "/home/sycy0911/.gemini/antigravity-ide/brain/b76e6b0f-d84c-4344-a7ad-e0a8ec582482";

async function verify() {
  console.log("=== VÉRIFICATION DU Z-INDEX DU HEADER SUR L'ACTE 4 ===");
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });

  await page.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 10000 });

  // Scroll jusqu'à ce que le burger 3D géant soit dans l'écran sous le Header
  while (true) {
    const scrollY = await page.evaluate(() => window.scrollY);
    if (scrollY >= 9650) break;
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(60);
  }

  await page.waitForTimeout(2000);

  // Vérification de computedStyle z-index et capture d'écran
  const zIndices = await page.evaluate(() => {
    const header = document.querySelector("header");
    const climaxSection = document.querySelector('section[aria-label="Climax Burger 3D"]');
    const canvasWrapper = document.querySelector('[data-testid="climax-3d-canvas-wrapper"]');
    return {
      headerZIndex: header ? window.getComputedStyle(header).zIndex : null,
      headerPosition: header ? window.getComputedStyle(header).position : null,
      climaxSectionZIndex: climaxSection ? window.getComputedStyle(climaxSection).zIndex : null,
      canvasWrapperZIndex: canvasWrapper ? window.getComputedStyle(canvasWrapper).zIndex : null,
    };
  });

  console.log("Z-INDICES COMPUTED:", JSON.stringify(zIndices, null, 2));

  await page.screenshot({ path: `${ARTIFACT_DIR}/verify-zindex-header-climax.png` });
  console.log("Screenshot sauvegardé dans verify-zindex-header-climax.png");

  await browser.close();
  console.log("=== VÉRIFICATION Z-INDEX TERMINÉE AVEC SUCCÈS ===");
}

verify().catch((err) => {
  console.error("Erreur vérification z-index:", err);
  process.exit(1);
});
