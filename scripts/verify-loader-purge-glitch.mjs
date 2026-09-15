import { chromium } from "playwright";
import fs from "fs";

const ARTIFACT_DIR = "/home/sycy0911/.gemini/antigravity-ide/brain/b76e6b0f-d84c-4344-a7ad-e0a8ec582482";

async function run() {
  console.log("=== VÉRIFICATION PLAYWRIGHT : LOADER & PURGE AI-SLOP ===");
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  // 1. DESKTOP TEST
  const pageDesk = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });

  console.log("Desktop: Navigation vers http://localhost:3001...");
  await pageDesk.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });

  // Capture screenshot during loader/glitch
  await pageDesk.screenshot({ path: `${ARTIFACT_DIR}/verify-01-loader-desktop.png` });
  console.log("Desktop: Screenshot Loader capturé.");

  // Attente du déblocage du Loader (doit disparaître complètement sans rester bloqué à 100%)
  console.log("Desktop: Attente déblocage loader (< 10s)...");
  await pageDesk.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 10000 });
  console.log("Desktop: SUCCESS — Le loader s'est démonté avec succès !");

  // Attente du montage complet du Hero
  await pageDesk.waitForTimeout(1000);
  await pageDesk.screenshot({ path: `${ARTIFACT_DIR}/verify-02-hero-unblocked-desktop.png` });

  // Simulation de scroll à la molette (smooth wheel scroll)
  console.log("Desktop: Simulation scroll molette...");
  for (let i = 0; i < 5; i++) {
    await pageDesk.mouse.wheel(0, 400);
    await pageDesk.waitForTimeout(200);
  }
  await pageDesk.waitForTimeout(800);
  await pageDesk.screenshot({ path: `${ARTIFACT_DIR}/verify-03-scroll-desktop.png` });

  // Scroll jusqu'à Storytelling (Acte 2.5) et Menu (Acte 3)
  for (let i = 0; i < 10; i++) {
    await pageDesk.mouse.wheel(0, 500);
    await pageDesk.waitForTimeout(150);
  }
  await pageDesk.waitForTimeout(800);
  await pageDesk.screenshot({ path: `${ARTIFACT_DIR}/verify-04-storytelling-desktop.png` });

  // 2. MOBILE TEST (iPhone 14 / modern smartphone)
  const pageMob = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  console.log("Mobile: Navigation vers http://localhost:3001...");
  await pageMob.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });

  console.log("Mobile: Attente déblocage loader...");
  await pageMob.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 10000 });
  console.log("Mobile: SUCCESS — Le loader s'est démonté sur mobile !");

  await pageMob.waitForTimeout(1000);
  await pageMob.screenshot({ path: `${ARTIFACT_DIR}/verify-05-hero-mobile.png` });

  // Scroll touch/wheel mobile
  for (let i = 0; i < 6; i++) {
    await pageMob.mouse.wheel(0, 300);
    await pageMob.waitForTimeout(200);
  }
  await pageMob.waitForTimeout(800);
  await pageMob.screenshot({ path: `${ARTIFACT_DIR}/verify-06-scroll-mobile.png` });

  await browser.close();
  console.log("=== VÉRIFICATION TERMINÉE AVEC SUCCÈS ===");
}

run().catch((err) => {
  console.error("ERREUR Playwright :", err);
  process.exit(1);
});
