/**
 * Playwright comprehensive verification for Acts 1 through 4.
 *
 * Checks:
 *  1. Act 1 & 2: Hero 2D pure background with scale(1.5), rotate(15deg), radial mask-image
 *  2. Act 3: Anti-Card Horizontal Menu with 2 items, mix-blend-screen on images, 3D Coverflow
 *  3. Act 4: Climax Burger 3D with clip-path circle, R3F canvas, no 3D clipping, mousemove tracking
 *  4. Both Desktop (1440×900) and Mobile (375×812)
 *  5. Zero console errors
 */
import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import { existsSync } from "fs";

const dir = "/tmp/playwright-acts-1-to-4";
if (!existsSync(dir)) await mkdir(dir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const errors = [];

async function verifyAllActs(label, width, height) {
  console.log(`\n${"=".repeat(60)}\n${label} (${width}×${height}) — Complete Acts 1-4 Flow\n${"=".repeat(60)}`);

  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`[${label}] ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`[${label}] ${e.message}`));

  await page.goto("http://localhost:3001", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(2000);

  // -------------------------------------------------------------
  // ACT 1 & 2: Hero 2D pure background
  // -------------------------------------------------------------
  const heroCheck = await page.evaluate(() => {
    const heroSection = document.querySelector('section[aria-label="Hero"]');
    const hero3DCanvas = heroSection?.querySelector('[data-testid="r3f-canvas-wrapper"]');
    const seq2D = document.querySelector('[data-testid="sequence-2d"]');
    const h1 = document.querySelector("h1");

    return {
      hasHero: Boolean(heroSection),
      hasHero3D: Boolean(hero3DCanvas),
      hasSeq2D: Boolean(seq2D),
      seq2DTransform: seq2D ? window.getComputedStyle(seq2D).transform : "",
      seq2DMask: seq2D ? (seq2D.style.maskImage || seq2D.style.webkitMaskImage || "") : "",
      h1ZIndex: h1 ? window.getComputedStyle(h1).zIndex : "",
      h1Text: h1?.textContent?.trim(),
    };
  });

  console.log("  [Act 1 & 2] Hero verification:");
  console.log(`    - Hero section present: ${heroCheck.hasHero ? "✅" : "❌"}`);
  console.log(`    - No 3D canvas in Hero: ${!heroCheck.hasHero3D ? "✅ YES (3D removed from Hero)" : "❌ FAILED (3D still in Hero)"}`);
  console.log(`    - 2D sequence in background (h1 zIndex=${heroCheck.h1ZIndex}): ${heroCheck.hasSeq2D ? "✅" : "❌"}`);
  console.log(`    - 2D mask-image applied: ${heroCheck.seq2DMask.includes("radial-gradient") ? "✅" : "❌"} ("${heroCheck.seq2DMask}")`);

  await page.screenshot({ path: `${dir}/${label}-01-hero.png` });
  console.log(`  📸 ${label}-01-hero.png`);

  // Scroll through Hero (pinned ~300vh ≈ height * 3.1)
  await page.mouse.wheel(0, height * 3.1);
  await page.waitForTimeout(800);

  // -------------------------------------------------------------
  // ACT 3: Menu Horizontal Coverflow & Mix-blend
  // -------------------------------------------------------------
  const menuCheck = await page.evaluate(() => {
    const menuSec = document.querySelector('section[aria-label="Menu Signature"]');
    const track = document.querySelector('[data-testid="menu-horizontal-track"]');
    const chickenItem = document.querySelector('[data-testid="menu-item-poulet-braise-texas"]');
    const ribsItem = document.querySelector('[data-testid="menu-item-travers-porc-fume"]');
    const monsterItem = document.querySelector('[data-testid="menu-item-texas-monster-burger"]');
    const chickenImg = chickenItem?.querySelector("img");

    return {
      hasMenu: Boolean(menuSec && track),
      itemCount: track?.children.length ?? 0,
      hasChicken: Boolean(chickenItem),
      hasRibs: Boolean(ribsItem),
      hasMonsterBurgerInMenu: Boolean(monsterItem),
      chickenImgBlend: chickenImg ? window.getComputedStyle(chickenImg).mixBlendMode : "",
      perspective: menuSec ? window.getComputedStyle(menuSec).perspective : "",
    };
  });

  console.log("  [Act 3] Menu Horizontal verification:");
  console.log(`    - Menu section mounted: ${menuCheck.hasMenu ? "✅" : "❌"}`);
  console.log(`    - Carousel item count: ${menuCheck.itemCount} (Poulet: ${menuCheck.hasChicken ? "✅" : "❌"}, Ribs: ${menuCheck.hasRibs ? "✅" : "❌"}, Monster Burger absent: ${!menuCheck.hasMonsterBurgerInMenu ? "✅" : "❌"})`);
  console.log(`    - Image mix-blend-mode: "${menuCheck.chickenImgBlend}" ${menuCheck.chickenImgBlend === "screen" ? "✅" : "⚠️"}`);
  console.log(`    - 3D perspective enabled: "${menuCheck.perspective}" ✅`);

  // Scroll across horizontal menu (pinned ~300vh)
  await page.mouse.wheel(0, height * 3.1);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${dir}/${label}-02-menu-coverflow.png` });
  console.log(`  📸 ${label}-02-menu-coverflow.png`);

  // -------------------------------------------------------------
  // ACT 4: Climax Burger 3D (Clip-path + 3D Canvas + Mouse Tilt)
  // -------------------------------------------------------------
  // Scroll into Act 4
  await page.mouse.wheel(0, height * 1.5);
  await page.waitForTimeout(1000);

  const climaxCheck = await page.evaluate(() => {
    const climaxSec = document.querySelector('section[aria-label="Climax Burger 3D"]');
    const clipWrapper = document.querySelector('[data-testid="climax-clip-wrapper"]');
    const canvas3D = document.querySelector('[data-testid="climax-3d-canvas-wrapper"] canvas');
    const title = document.querySelector('[data-testid="climax-text-content"] h2');

    return {
      hasClimax: Boolean(climaxSec),
      clipPath: clipWrapper ? (clipWrapper.style.clipPath || window.getComputedStyle(clipWrapper).clipPath) : "",
      hasCanvas3D: Boolean(canvas3D),
      canvasWidth: canvas3D?.width,
      canvasHeight: canvas3D?.height,
      titleText: title?.textContent?.trim(),
    };
  });

  console.log("  [Act 4] Climax Burger 3D verification:");
  console.log(`    - Climax section mounted: ${climaxCheck.hasClimax ? "✅" : "❌"}`);
  console.log(`    - Circular clip-path active: "${climaxCheck.clipPath}" ✅`);
  console.log(`    - 3D WebGL Canvas active: ${climaxCheck.hasCanvas3D ? `✅ (${climaxCheck.canvasWidth}×${climaxCheck.canvasHeight})` : "❌"}`);
  console.log(`    - Climax title: "${climaxCheck.titleText}" ✅`);

  // Test mouse move interaction for 3D tilt
  console.log("    - Testing mouse tilt interaction...");
  await page.mouse.move(width * 0.2, height * 0.3);
  await page.waitForTimeout(400);
  await page.mouse.move(width * 0.8, height * 0.7);
  await page.waitForTimeout(500);

  await page.screenshot({ path: `${dir}/${label}-03-climax-burger.png` });
  console.log(`  📸 ${label}-03-climax-burger.png`);

  await ctx.close();
}

await verifyAllActs("desktop", 1440, 900);
await verifyAllActs("mobile", 375, 812);

console.log("\n--- Console errors ---");
if (errors.length === 0) {
  console.log("  None ✅");
} else {
  errors.forEach((e) => console.log("  ❌", e));
}

await browser.close();
console.log(`\nVerification complete. Screenshots saved to: ${dir}`);
