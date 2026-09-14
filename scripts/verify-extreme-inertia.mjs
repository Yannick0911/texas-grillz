import { chromium } from "playwright";
import fs from "fs";
import path from "path";

const ARTIFACTS_DIR = "/home/sycy0911/.gemini/antigravity-ide/brain/97d6b61f-cb99-42ce-9676-2ad227f8d127";
const SCREENSHOTS_DIR = path.join(ARTIFACTS_DIR, "screenshots");
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

async function wheelScroll(page, deltaY, steps = 6, delay = 200) {
  const step = deltaY / steps;
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, step);
    await page.waitForTimeout(delay);
  }
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  console.log("=== Lancement de la vérification Playwright (Inertie, Cendres, SVG, Refonte) ===");

  // 1. DESKTOP (1440x900)
  console.log("\n--- RUN DESKTOP ---");
  const ctxDesk = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const pageDesk = await ctxDesk.newPage();
  await pageDesk.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
  await pageDesk.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 15000 });
  await pageDesk.waitForTimeout(1500);

  // Move cursor to center to activate custom spark cursor
  await pageDesk.mouse.move(720, 450);
  await pageDesk.waitForTimeout(300);

  // 1. Hero initial
  await pageDesk.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-01-hero-intro.png") });
  console.log("✓ desktop-01-hero-intro.png");

  // 2. Hero explosion with SVG annotations (middle of Hero pin)
  await wheelScroll(pageDesk, 1600, 8, 200);
  await pageDesk.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-02-hero-explosion.png") });
  console.log("✓ desktop-02-hero-explosion.png");

  // 3. Storytelling (frame heading and body)
  await wheelScroll(pageDesk, 1300, 8, 200);
  await pageDesk.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-03-storytelling.png") });
  console.log("✓ desktop-03-storytelling.png");

  // 4. Menu Horizontal (scroll into track)
  await wheelScroll(pageDesk, 2200, 10, 200);
  await pageDesk.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-04-menu-horizontal.png") });
  console.log("✓ desktop-04-menu-horizontal.png");

  // 5. Climax
  await wheelScroll(pageDesk, 7500, 15, 200);
  await pageDesk.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-05-climax.png") });
  console.log("✓ desktop-05-climax.png");

  // 6. Chef Maxwell Slicing (scroll deeper into the slice reveal)
  await wheelScroll(pageDesk, 4400, 12, 200);
  await pageDesk.screenshot({ path: path.join(SCREENSHOTS_DIR, "desktop-06-chef-maxwell-slicing.png") });
  console.log("✓ desktop-06-chef-maxwell-slicing.png");

  await ctxDesk.close();

  // 2. MOBILE RUN (390x844 - iPhone 14)
  console.log("\n--- RUN MOBILE (390x844) ---");
  const ctxMob = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const pageMob = await ctxMob.newPage();
  await pageMob.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
  await pageMob.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 15000 });
  await pageMob.waitForTimeout(1500);

  // 1. Mobile Hero intro
  await pageMob.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-01-hero-intro.png") });
  console.log("✓ mobile-01-hero-intro.png");

  // 2. Mobile Hero explosion
  await wheelScroll(pageMob, 1600, 8, 200);
  await pageMob.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-02-hero-explosion.png") });
  console.log("✓ mobile-02-hero-explosion.png");

  // 3. Mobile Storytelling
  await wheelScroll(pageMob, 1800, 8, 200);
  await pageMob.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-03-storytelling.png") });
  console.log("✓ mobile-03-storytelling.png");

  // 4. Mobile Menu
  await wheelScroll(pageMob, 2200, 8, 200);
  await pageMob.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-04-menu-horizontal.png") });
  console.log("✓ mobile-04-menu-horizontal.png");

  // 5. Mobile Chef Maxwell
  await wheelScroll(pageMob, 7000, 15, 200);
  await pageMob.screenshot({ path: path.join(SCREENSHOTS_DIR, "mobile-06-chef-maxwell-slicing.png") });
  console.log("✓ mobile-06-chef-maxwell-slicing.png");

  await ctxMob.close();
  await browser.close();
  console.log("\n=== Vérification visuelle terminée avec succès ! ===");
}

run().catch((err) => {
  console.error("Erreur durant la vérification Playwright :", err);
  process.exit(1);
});
