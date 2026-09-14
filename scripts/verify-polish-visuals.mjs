import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ARTIFACTS_DIR = "/home/sycy0911/.gemini/antigravity-ide/brain/97d6b61f-cb99-42ce-9676-2ad227f8d127";
const SCREENSHOTS_DIR = path.join(ARTIFACTS_DIR, "screenshots");
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

async function runVerification() {
  const browser = await chromium.launch({ headless: true });
  console.log("=== Lancement de la vérification Playwright (Desktop & Mobile) ===");

  // ──────────────────────────────────────────────
  // 1. DESKTOP RUN
  // ──────────────────────────────────────────────
  console.log("\n--- TEST DESKTOP (1440x900) ---");
  const contextDesktop = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await contextDesktop.newPage();

  console.log("Navigation vers http://localhost:3001...");
  await page.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });

  // Attente fin du loader
  console.log("Attente fin du Loader...");
  await page.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 15000 });
  await page.waitForTimeout(1500); // laisser l'animation d'intro se dérouler

  // Capture 1: Hero Initial Desktop
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-01-hero-intro.png") });
  console.log("✓ Capture sauvegardée : desktop-01-hero-intro.png");

  // Scroll dans le Hero (+250% = ~2250px)
  console.log("Simulation scroll à la molette dans le Hero (Explosion & Annotations SVG)...");
  for (let i = 0; i < 5; i++) {
    await page.mouse.wheel(0, 450);
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-02-hero-explosion.png") });
  console.log("✓ Capture sauvegardée : desktop-02-hero-explosion.png");

  // Scroll vers Storytelling (Acte 2.5)
  console.log("Scroll vers Acte 2.5 Storytelling...");
  for (let i = 0; i < 2; i++) {
    await page.mouse.wheel(0, 450);
    await page.waitForTimeout(350);
  }
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-03-storytelling.png") });
  console.log("✓ Capture sauvegardée : desktop-03-storytelling.png");

  // Scroll vers MenuHorizontal
  console.log("Scroll vers MenuHorizontal...");
  for (let i = 0; i < 3; i++) {
    await page.mouse.wheel(0, 450);
    await page.waitForTimeout(350);
  }
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-04-menu-horizontal.png") });
  console.log("✓ Capture sauvegardée : desktop-04-menu-horizontal.png");

  // Scroll vers Acte 4 (ClimaxBurger3D)
  console.log("Scroll vers Acte 4 (ClimaxBurger3D)...");
  for (let i = 0; i < 8; i++) {
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-05-climax.png") });
  console.log("✓ Capture sauvegardée : desktop-05-climax.png");

  await contextDesktop.close();

  // ──────────────────────────────────────────────
  // 2. MOBILE RUN (iPhone 14 / Pixel 7: 390x844)
  // ──────────────────────────────────────────────
  console.log("\n--- TEST MOBILE (390x844) ---");
  const contextMobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1",
    isMobile: true,
    hasTouch: true,
  });
  const pageMobile = await contextMobile.newPage();

  console.log("Navigation mobile vers http://localhost:3001...");
  await pageMobile.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });

  await pageMobile.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 15000 });
  await pageMobile.waitForTimeout(1500);

  // Capture Mobile Hero Intro
  await pageMobile.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-01-hero-intro.png") });
  console.log("✓ Capture mobile sauvegardée : mobile-01-hero-intro.png");

  // Scroll molette / touch scroll simulation sur Hero
  for (let i = 0; i < 6; i++) {
    await pageMobile.mouse.wheel(0, 350);
    await pageMobile.waitForTimeout(300);
  }
  await pageMobile.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-02-hero-explosion.png") });
  console.log("✓ Capture mobile sauvegardée : mobile-02-hero-explosion.png");

  // Scroll vers Storytelling
  for (let i = 0; i < 4; i++) {
    await pageMobile.mouse.wheel(0, 350);
    await pageMobile.waitForTimeout(300);
  }
  await pageMobile.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-03-storytelling.png") });
  console.log("✓ Capture mobile sauvegardée : mobile-03-storytelling.png");

  // Scroll vers Menu
  for (let i = 0; i < 6; i++) {
    await pageMobile.mouse.wheel(0, 350);
    await pageMobile.waitForTimeout(300);
  }
  await pageMobile.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-04-menu-horizontal.png") });
  console.log("✓ Capture mobile sauvegardée : mobile-04-menu-horizontal.png");

  // Scroll vers Climax
  for (let i = 0; i < 8; i++) {
    await pageMobile.mouse.wheel(0, 350);
    await pageMobile.waitForTimeout(300);
  }
  await pageMobile.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-05-climax.png") });
  console.log("✓ Capture mobile sauvegardée : mobile-05-climax.png");

  await contextMobile.close();
  await browser.close();

  console.log("\n=== Vérification visuelle terminée avec succès ! ===");
}

runVerification().catch((err) => {
  console.error("Erreur de vérification :", err);
  process.exit(1);
});
