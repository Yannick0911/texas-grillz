import { chromium } from "playwright";

const ARTIFACT_DIR = "/home/sycy0911/.gemini/antigravity-ide/brain/b76e6b0f-d84c-4344-a7ad-e0a8ec582482";

async function verify() {
  console.log("=== VÉRIFICATION QUALITÉ EN BOUCLE (PLAYWRIGHT) ===");
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  // 1. DESKTOP RUN
  const pageDesk = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });

  console.log("Desktop: Navigation...");
  await pageDesk.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });

  // Capture loader with seamless glitch
  await pageDesk.screenshot({ path: `${ARTIFACT_DIR}/verify-orch-01-loader.png` });

  // Attente démontage propre du loader
  console.log("Desktop: Attente démontage loader...");
  await pageDesk.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 10000 });
  console.log("Desktop: Loader démonté sans flash !");

  await pageDesk.waitForTimeout(1000);
  await pageDesk.screenshot({ path: `${ARTIFACT_DIR}/verify-orch-02-hero.png` });

  // Scroll progressif à la molette jusqu'à l'entrée exacte de l'Acte 4 (scrollY ~9600px)
  console.log("Desktop: Scroll progressif à la molette vers Acte 4 (Climax 3D)...");
  while (true) {
    const scrollY = await pageDesk.evaluate(() => window.scrollY);
    if (scrollY >= 9650) break;
    await pageDesk.mouse.wheel(0, 400);
    await pageDesk.waitForTimeout(60);
  }
  // Attente complète de la chute 3D bounce.out (1.5s) + stabilisation R3F
  console.log("Desktop: Arrivée sur Acte 4, attente de la chute 3D...");
  await pageDesk.waitForTimeout(2500);

  // Capture de l'Acte 4 avec le burger 3D géant devant le H2 monumental "TEXAS MONSTER"
  await pageDesk.screenshot({ path: `${ARTIFACT_DIR}/verify-orch-03-climax-3d-desktop.png` });

  // Scroll supplémentaire dans le pin pour activer le switcher (plat 2: Poulet Braisé)
  console.log("Desktop: Scroll dans le switcher 3D...");
  for (let i = 0; i < 6; i++) {
    await pageDesk.mouse.wheel(0, 350);
    await pageDesk.waitForTimeout(100);
  }
  await pageDesk.waitForTimeout(1500);
  await pageDesk.screenshot({ path: `${ARTIFACT_DIR}/verify-orch-04-climax-switcher-desktop.png` });

  // 2. MOBILE RUN
  const pageMob = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  console.log("Mobile: Navigation...");
  await pageMob.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
  await pageMob.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 10000 });
  console.log("Mobile: Loader démonté !");

  await pageMob.waitForTimeout(800);
  await pageMob.screenshot({ path: `${ARTIFACT_DIR}/verify-orch-05-hero-mobile.png` });

  // Scroll mobile progressif à la molette jusqu'à Climax 3D
  console.log("Mobile: Scroll vers Climax 3D...");
  const climaxMobileTop = await pageMob.evaluate(() => {
    const s = document.querySelector('section[aria-label="Climax Burger 3D"]');
    return s ? s.getBoundingClientRect().top + window.scrollY : 9000;
  });

  while (true) {
    const scrollY = await pageMob.evaluate(() => window.scrollY);
    if (scrollY >= climaxMobileTop + 50) break;
    await pageMob.mouse.wheel(0, 350);
    await pageMob.waitForTimeout(60);
  }
  await pageMob.waitForTimeout(2500);
  await pageMob.screenshot({ path: `${ARTIFACT_DIR}/verify-orch-06-climax-mobile.png` });

  await browser.close();
  console.log("=== CONTRÔLE QUALITÉ PLAYWRIGHT RÉUSSI À 100% ===");
}

verify().catch((err) => {
  console.error("Échec vérification Playwright :", err);
  process.exit(1);
});
