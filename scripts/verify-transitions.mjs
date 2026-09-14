import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

console.log("Navigating to http://localhost:3001...");
await page.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });

// Wait for loader to finish
await page.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 15000 });
await page.waitForTimeout(1000);

// Check 1: Hero entrance animation ran
const heroTitleStyle = await page.evaluate(() => {
  const h1 = document.querySelector("h1");
  const s2d = document.querySelector('[data-testid="sequence-2d"]');
  return {
    h1Opacity: h1 ? window.getComputedStyle(h1).opacity : null,
    h1Transform: h1 ? window.getComputedStyle(h1).transform : null,
    s2dOpacity: s2d ? window.getComputedStyle(s2d).opacity : null,
    s2dTransform: s2d ? window.getComputedStyle(s2d).transform : null,
  };
});
console.log("Hero Entrance Check:", heroTitleStyle);

// Check 2: Scroll through Hero (400% scroll = 4 * 900 = 3600px)
console.log("Scrolling through Hero 400%...");
for (let i = 0; i < 8; i++) {
  await page.mouse.wheel(0, 450);
  await page.waitForTimeout(100);
}

// Check 3: MenuHorizontal active
const menuTrackX = await page.evaluate(() => {
  const track = document.querySelector('[data-testid="menu-horizontal-track"]');
  return track ? window.getComputedStyle(track).transform : null;
});
console.log("Menu Track Transform after entering Menu:", menuTrackX);

// Scroll through MenuHorizontal
console.log("Scrolling through MenuHorizontal...");
for (let i = 0; i < 8; i++) {
  await page.mouse.wheel(0, 350);
  await page.waitForTimeout(100);
}

const menuTrackX2 = await page.evaluate(() => {
  const track = document.querySelector('[data-testid="menu-horizontal-track"]');
  return track ? window.getComputedStyle(track).transform : null;
});
console.log("Menu Track Transform after scrolling track:", menuTrackX2);

// Check 4: Scrolling towards Act 4 and sampling clip-path
console.log("Scrolling towards Act 4 and sampling clip-path aperture...");
const clipSamples = [];
for (let i = 0; i < 10; i++) {
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(100);
  const sample = await page.evaluate(() => {
    const el = document.querySelector('[data-testid="climax-clip-wrapper"]');
    const scrollY = window.scrollY;
    return {
      scrollY,
      clipPath: el ? el.style.clipPath : "",
    };
  });
  clipSamples.push(sample);
}
console.log("Clip-path progression during scroll towards Climax:", clipSamples);

await browser.close();
console.log("Transition test finished successfully!");
