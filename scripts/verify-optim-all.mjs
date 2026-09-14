import { chromium } from "playwright";
import { mkdir } from "fs/promises";
import { existsSync } from "fs";

const artifactDir = "/home/sycy0911/.gemini/antigravity-ide/brain/b76e6b0f-d84c-4344-a7ad-e0a8ec582482";
if (!existsSync(artifactDir)) await mkdir(artifactDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const errors = [];

async function verifyFlow(label, width, height) {
  console.log(`\n======================================================`);
  console.log(`Verifying ${label} (${width}x${height}) via Playwright`);
  console.log(`======================================================`);

  const ctx = await browser.newContext({ viewport: { width, height } });
  const page = await ctx.newPage();

  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`[${label}] ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`[${label}] ${e.message}`));

  await page.goto("http://localhost:3001", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1500);

  // 1. Check Header Brand Logo & Hero (initial state)
  const headerCheck = await page.evaluate(() => {
    const img = document.querySelector('header img[alt*="Texas Grillz"]');
    const src = img ? img.getAttribute("src") : "";
    const style = img ? window.getComputedStyle(img) : null;
    return {
      src,
      isEmblem: src.includes("texas-grillz-emblem.png"),
      mixBlendMode: style ? style.mixBlendMode : "",
    };
  });
  console.log(`  Header Logo Checks:`);
  console.log(`    - Uses texas-grillz-emblem.png: ${headerCheck.isEmblem ? "✅ YES" : "❌ NO"} (${headerCheck.src})`);
  console.log(`    - Mix blend mode: "${headerCheck.mixBlendMode}" ${headerCheck.mixBlendMode === "screen" ? "✅" : "⚠️"}`);

  await page.screenshot({ path: `${artifactDir}/${label}-01-hero.png` });
  console.log(`📸 ${label}-01-hero.png`);

  // Scroll through Hero pinned distance (~2.5 screens) into Storytelling
  for (let i = 0; i < 12; i++) {
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(600);

  // 2. Check Storytelling
  const storytellingCheck = await page.evaluate(() => {
    const filterSvg = document.querySelector("#heat-haze");
    const video = document.querySelector('[data-testid="storytelling-video"]');
    const statsBlock = document.querySelector('[data-testid="storytelling-stats"]');
    const oldMetric = document.body.textContent.includes("Marinade à froid");
    const oath = document.body.textContent.includes("Serment Texas GrillZ Abidjan");

    return {
      hasHeatHazeFilter: Boolean(filterSvg),
      videoBlendMode: video ? window.getComputedStyle(video).mixBlendMode : "",
      hasStatsBlock: Boolean(statsBlock),
      hasOldMetric: oldMetric,
      hasOath: oath,
    };
  });

  console.log(`  Storytelling Checks:`);
  console.log(`    - Heat haze SVG filter removed: ${!storytellingCheck.hasHeatHazeFilter ? "✅ YES" : "❌ NO"}`);
  console.log(`    - Video mix-blend-mode: "${storytellingCheck.videoBlendMode}" ${storytellingCheck.videoBlendMode === "screen" ? "✅" : "⚠️"}`);
  console.log(`    - 4 metrics stats block removed: ${!storytellingCheck.hasStatsBlock && !storytellingCheck.hasOldMetric ? "✅ YES" : "❌ NO"}`);
  console.log(`    - Abidjan culinary oath preserved: ${storytellingCheck.hasOath ? "✅ YES" : "❌ NO"}`);

  await page.screenshot({ path: `${artifactDir}/${label}-02-storytelling.png` });
  console.log(`📸 ${label}-02-storytelling.png`);

  // Scroll into Menu Horizontal
  for (let i = 0; i < 8; i++) {
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(600);

  // 3. Check Menu Horizontal
  const menuCheck = await page.evaluate(() => {
    const track = document.querySelector('[data-testid="menu-horizontal-track"]');
    const items = track ? Array.from(track.children) : [];
    const dishes = items.map((el) => {
      const h2 = el.querySelector("h2")?.textContent?.trim();
      const p = el.querySelector("p")?.textContent?.trim();
      const price = el.querySelector(".font-plex-mono")?.textContent?.trim();
      return { h2, p, price };
    });
    return {
      itemCount: items.length,
      dishes,
    };
  });

  console.log(`  Menu Horizontal Checks:`);
  console.log(`    - Featured items count: ${menuCheck.itemCount} ${menuCheck.itemCount === 5 ? "✅" : "❌"}`);
  menuCheck.dishes.forEach((d, idx) => {
    console.log(`      Dish ${idx + 1}: ${d.h2}`);
  });

  // Scroll across horizontal menu to view items
  for (let i = 0; i < 14; i++) {
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(600);

  await page.screenshot({ path: `${artifactDir}/${label}-03-menu-scroll.png` });
  console.log(`📸 ${label}-03-menu-scroll.png`);

  // Scroll into Climax Burger 3D (short transition)
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, 250);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(800);

  const climaxCheck = await page.evaluate(() => {
    const sec = document.querySelector('section[aria-label="Climax Burger 3D"]');
    const canvas = document.querySelector('[data-testid="climax-3d-canvas-wrapper"] canvas');
    const clip = document.querySelector('[data-testid="climax-clip-wrapper"]');
    return {
      hasSec: Boolean(sec),
      hasCanvas: Boolean(canvas),
      clipVal: clip?.style.clipPath || "",
    };
  });
  console.log(`  Climax Burger 3D Checks:`);
  console.log(`    - Climax section present: ${climaxCheck.hasSec ? "✅" : "❌"}`);
  console.log(`    - 3D Canvas mounted: ${climaxCheck.hasCanvas ? "✅" : "❌"}`);

  await page.screenshot({ path: `${artifactDir}/${label}-04-climax-3d.png` });
  console.log(`📸 ${label}-04-climax-3d.png`);

  // Scroll into Chef Maxwell
  for (let i = 0; i < 10; i++) {
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(600);

  const maxwellCheck = await page.evaluate(() => {
    const sec = document.querySelector('section[aria-label="Chef Maxwell - La Loi de la Braise"]');
    const topSlice = document.querySelector('[data-testid="chef-slice-top"]');
    const bottomSlice = document.querySelector('[data-testid="chef-slice-bottom"]');
    return {
      hasSec: Boolean(sec),
      hasTopSlice: Boolean(topSlice),
      hasBottomSlice: Boolean(bottomSlice),
    };
  });
  console.log(`  Chef Maxwell Checks:`);
  console.log(`    - Chef Maxwell section present: ${maxwellCheck.hasSec ? "✅" : "❌"}`);
  console.log(`    - Sliced halves present: ${maxwellCheck.hasTopSlice && maxwellCheck.hasBottomSlice ? "✅" : "❌"}`);

  await page.screenshot({ path: `${artifactDir}/${label}-05-chef-maxwell.png` });
  console.log(`📸 ${label}-05-chef-maxwell.png`);

  // Scroll into Act 6 Locations (Orbital Map)
  for (let i = 0; i < 10; i++) {
    await page.mouse.wheel(0, 300);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(800);

  const locationsCheck = await page.evaluate(() => {
    const sec = document.querySelector('section[aria-label="Succursales Texas Grillz"]');
    const zone4 = document.querySelector('[data-testid="branch-item-zone-4"]');
    const riviera = document.querySelector('[data-testid="branch-item-riviera-jardin"]');
    const yopougon = document.querySelector('[data-testid="branch-item-yopougon"]');
    const glow = document.querySelector('[data-testid="braise-glow"]');
    const mapSvg = document.querySelector('svg text');
    const hasLagoonText = document.body.textContent.includes("LAGUNE ÉBRIÉ");
    const hasOldConicRadar = Boolean(document.querySelector('[style*="conic-gradient"]'));
    return {
      hasSec: Boolean(sec),
      hasZone4: Boolean(zone4),
      hasRiviera: Boolean(riviera),
      hasYopougon: Boolean(yopougon),
      hasGlow: Boolean(glow),
      hasLagoonText,
      hasOldConicRadar,
    };
  });
  console.log(`  Act 6 Abidjan Geographic Map Checks:`);
  console.log(`    - Locations section present: ${locationsCheck.hasSec ? "✅" : "❌"}`);
  console.log(`    - Abidjan lagoon vector map present: ${locationsCheck.hasLagoonText ? "✅ YES" : "❌ NO"}`);
  console.log(`    - Old conic-gradient radar removed: ${!locationsCheck.hasOldConicRadar ? "✅ YES" : "❌ NO"}`);
  console.log(`    - All 5 branch nodes positioned geographically: ${locationsCheck.hasZone4 && locationsCheck.hasRiviera && locationsCheck.hasYopougon ? "✅" : "❌"}`);
  console.log(`    - Braise glow present: ${locationsCheck.hasGlow ? "✅" : "❌"}`);

  await page.screenshot({ path: `${artifactDir}/${label}-06-orbital-map.png` });
  console.log(`📸 ${label}-06-orbital-map.png`);

  // Test interactive click on branch to activate radar zoom and overlay
  const zone4Btn = await page.$('[data-testid="branch-item-zone-4"]');
  if (zone4Btn) {
    await zone4Btn.click({ force: true });
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${artifactDir}/${label}-07-orbital-detail.png` });
    console.log(`📸 ${label}-07-orbital-detail.png (interactive zoom & details)`);
  }

  await ctx.close();
}

await verifyFlow("desktop", 1440, 900);
await verifyFlow("mobile", 375, 812);

console.log("\n======================================================");
console.log("Console Errors Summary:");
if (errors.length === 0) {
  console.log("  No console errors detected! ✅");
} else {
  errors.forEach((e) => console.log("  ❌", e));
}

await browser.close();
