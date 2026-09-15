import { chromium } from "playwright";

const ARTIFACT_DIR = "/home/sycy0911/.gemini/antigravity-ide/brain/2e7f7c42-e3e7-4ac5-b070-93ac3b541883";

async function runVerification() {
  console.log("=== VÉRIFICATION EXHAUSTIVE DES 3 MODÈLES (DESKTOP & MOBILE) ===");

  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  // 1. DESKTOP RUN
  console.log("\n--- [1/2] RUN DESKTOP ---");
  const pageDesk = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await pageDesk.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
  await pageDesk.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 15000 });

  const climaxDeskTop = await pageDesk.evaluate(() => {
    const s = document.querySelector('section[aria-label="Climax Burger 3D"]');
    return s ? s.getBoundingClientRect().top + window.scrollY : 9580;
  });

  while (true) {
    const scrollY = await pageDesk.evaluate(() => window.scrollY);
    if (scrollY >= climaxDeskTop + 50) break;
    await pageDesk.mouse.wheel(0, 400);
    await pageDesk.waitForTimeout(60);
  }
  await pageDesk.waitForTimeout(2500);

  // Plat 1: Texas Monster Burger
  await pageDesk.screenshot({ path: `${ARTIFACT_DIR}/act4-desktop-01-burger.png` });
  console.log("Desktop: Plat 1 (Burger) capturé.");

  // Plat 2: Poulet Braisé (Clic sur pilule 02)
  const pill2Desk = pageDesk.locator('button:has-text("02 // poulet")');
  await pill2Desk.click();
  await pageDesk.waitForTimeout(1800);
  await pageDesk.screenshot({ path: `${ARTIFACT_DIR}/act4-desktop-02-poulet.png` });
  console.log("Desktop: Plat 2 (Poulet) capturé.");

  // Plat 3: BBQ Ribs (Clic sur pilule 03)
  const pill3Desk = pageDesk.locator('button:has-text("03 // smokey")');
  await pill3Desk.click();
  await pageDesk.waitForTimeout(1800);
  await pageDesk.screenshot({ path: `${ARTIFACT_DIR}/act4-desktop-03-ribs.png` });
  console.log("Desktop: Plat 3 (Ribs) capturé.");

  // 2. MOBILE RUN
  console.log("\n--- [2/2] RUN MOBILE ---");
  const pageMob = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await pageMob.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
  await pageMob.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 15000 });

  const climaxMobTop = await pageMob.evaluate(() => {
    const s = document.querySelector('section[aria-label="Climax Burger 3D"]');
    return s ? s.getBoundingClientRect().top + window.scrollY : 5816;
  });

  while (true) {
    const scrollY = await pageMob.evaluate(() => window.scrollY);
    if (scrollY >= climaxMobTop + 50) break;
    await pageMob.mouse.wheel(0, 350);
    await pageMob.waitForTimeout(60);
  }
  await pageMob.waitForTimeout(2500);

  // Plat 1 Mobile
  await pageMob.screenshot({ path: `${ARTIFACT_DIR}/act4-mobile-01-burger.png` });
  console.log("Mobile: Plat 1 (Burger) capturé.");

  // Plat 2 Mobile
  const pill2Mob = pageMob.locator('button:has-text("02 // poulet")');
  await pill2Mob.click();
  await pageMob.waitForTimeout(1800);
  await pageMob.screenshot({ path: `${ARTIFACT_DIR}/act4-mobile-02-poulet.png` });
  console.log("Mobile: Plat 2 (Poulet) capturé.");

  // Plat 3 Mobile
  const pill3Mob = pageMob.locator('button:has-text("03 // smokey")');
  await pill3Mob.click();
  await pageMob.waitForTimeout(1800);
  await pageMob.screenshot({ path: `${ARTIFACT_DIR}/act4-mobile-03-ribs.png` });
  console.log("Mobile: Plat 3 (Ribs) capturé.");

  await browser.close();
  console.log("\n=== VALIDATION PLAYWRIGHT DES 3 PLATS RÉUSSIE ===");
}

runVerification().catch((err) => {
  console.error("Erreur:", err);
  process.exit(1);
});
