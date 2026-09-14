import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ARTIFACTS_DIR = "/home/sycy0911/.gemini/antigravity-ide/brain/97d6b61f-cb99-42ce-9676-2ad227f8d127";
const SCREENSHOTS_DIR = path.join(ARTIFACTS_DIR, "screenshots");
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

async function wheelToSection(page, selector, targetFraction = 0.5) {
  for (let i = 0; i < 35; i++) {
    const loc = page.locator(selector);
    if (await loc.count() === 0) break;
    const box = await loc.boundingBox();
    if (!box) break;
    const vh = page.viewportSize().height;
    const targetY = box.y + box.height * targetFraction;
    const diff = targetY - vh * 0.5;
    if (Math.abs(diff) < 100) break;
    const step = Math.sign(diff) * Math.min(Math.abs(diff), 320);
    await page.mouse.wheel(0, step);
    await page.waitForTimeout(220);
  }
}

async function runVerification() {
  const browser = await chromium.launch({ headless: true });
  console.log("=== Lancement de la vérification Playwright (Desktop & Mobile) ===");

  // ──────────────────────────────────────────────
  // 1. DESKTOP RUN (1440x900)
  // ──────────────────────────────────────────────
  console.log("\n--- TEST DESKTOP (1440x900) ---");
  const contextDesktop = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await contextDesktop.newPage();

  console.log("Navigation vers http://localhost:3001...");
  await page.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });

  console.log("Attente fin du Loader...");
  await page.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 15000 });
  await page.waitForTimeout(1500);

  // Capture 1: Hero Initial Desktop
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-01-hero-intro.png") });
  console.log("✓ Capture sauvegardée : desktop-01-hero-intro.png");

  // Hero explosion
  console.log("Simulation scroll à la molette dans le Hero (Explosion & Annotations SVG)...");
  for (let i = 0; i < 5; i++) {
    await page.mouse.wheel(0, 450);
    await page.waitForTimeout(250);
  }
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-02-hero-explosion.png") });
  console.log("✓ Capture sauvegardée : desktop-02-hero-explosion.png");

  // Storytelling (Acte 2.5)
  console.log("Scroll vers Acte 2.5 Storytelling...");
  await wheelToSection(page, 'section[aria-label="Storytelling - L\'art de la braise"]', 0.45);
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-03-storytelling.png") });
  console.log("✓ Capture sauvegardée : desktop-03-storytelling.png");

  // Menu Signature (Acte 3)
  console.log("Scroll vers MenuHorizontal...");
  await wheelToSection(page, 'section[aria-label="Menu Signature"]', 0.5);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-04-menu-horizontal.png") });
  console.log("✓ Capture sauvegardée : desktop-04-menu-horizontal.png");

  // Climax Burger 3D (Acte 4)
  console.log("Scroll vers Acte 4 (ClimaxBurger3D)...");
  await wheelToSection(page, 'section[aria-label="Climax Burger 3D"]', 0.5);
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-05-climax.png") });
  console.log("✓ Capture sauvegardée : desktop-05-climax.png");

  // Chef Maxwell (Acte 5)
  console.log("Scroll vers Acte 5 (Chef Maxwell & Slicing)...");
  await wheelToSection(page, 'section[aria-label="Chef Maxwell - La Loi de la Braise"]', 0.5);
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-06-chef-maxwell-slicing.png") });
  console.log("✓ Capture sauvegardée : desktop-06-chef-maxwell-slicing.png");

  // Succursales Locations (Acte 6)
  console.log("Scroll vers Acte 6 (Succursales Locations & Lueur de Braise)...");
  await wheelToSection(page, 'section[aria-label="Succursales Texas Grillz"]', 0.4);
  await page.mouse.move(720, 450);
  const branchItem = page.locator('[data-testid="branch-item-riviera-jardin"]');
  if (await branchItem.count()) {
    await branchItem.hover();
    await page.waitForTimeout(400);
  }
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-07-locations-succursales.png") });
  console.log("✓ Capture sauvegardée : desktop-07-locations-succursales.png");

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

  // Hero explosion mobile
  for (let i = 0; i < 5; i++) {
    await pageMobile.mouse.wheel(0, 350);
    await pageMobile.waitForTimeout(250);
  }
  await pageMobile.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-02-hero-explosion.png") });
  console.log("✓ Capture mobile sauvegardée : mobile-02-hero-explosion.png");

  // Storytelling mobile
  await wheelToSection(pageMobile, 'section[aria-label="Storytelling - L\'art de la braise"]', 0.4);
  await pageMobile.waitForTimeout(400);
  await pageMobile.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-03-storytelling.png") });
  console.log("✓ Capture mobile sauvegardée : mobile-03-storytelling.png");

  // Menu mobile
  await wheelToSection(pageMobile, 'section[aria-label="Menu Signature"]', 0.5);
  await pageMobile.waitForTimeout(400);
  await pageMobile.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-04-menu-horizontal.png") });
  console.log("✓ Capture mobile sauvegardée : mobile-04-menu-horizontal.png");

  // Climax mobile
  await wheelToSection(pageMobile, 'section[aria-label="Climax Burger 3D"]', 0.5);
  await pageMobile.waitForTimeout(500);
  await pageMobile.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-05-climax.png") });
  console.log("✓ Capture mobile sauvegardée : mobile-05-climax.png");

  // Chef Maxwell mobile
  await wheelToSection(pageMobile, 'section[aria-label="Chef Maxwell - La Loi de la Braise"]', 0.5);
  await pageMobile.waitForTimeout(500);
  await pageMobile.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-06-chef-maxwell-slicing.png") });
  console.log("✓ Capture mobile sauvegardée : mobile-06-chef-maxwell-slicing.png");

  // Succursales mobile
  await wheelToSection(pageMobile, 'section[aria-label="Succursales Texas Grillz"]', 0.4);
  await pageMobile.waitForTimeout(400);
  await pageMobile.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-07-locations-succursales.png") });
  console.log("✓ Capture mobile sauvegardée : mobile-07-locations-succursales.png");

  await contextMobile.close();
  await browser.close();

  console.log("\n=== Vérification visuelle terminée avec succès ! ===");
}

runVerification().catch((err) => {
  console.error("Erreur de vérification :", err);
  process.exit(1);
});
