import { chromium } from "playwright";

const ARTIFACT_DIR = "/home/sycy0911/.gemini/antigravity-ide/brain/2e7f7c42-e3e7-4ac5-b070-93ac3b541883";

async function verify() {
  console.log("=== VÉRIFICATION DU NOUVEL ABAISSEMENT AXE Y (ACTE 4) ===");
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  // 1. DESKTOP RUN
  console.log("\n--- 1. DESKTOP VIEWPORT (1440x900) ---");
  const pageDesk = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });

  await pageDesk.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
  await pageDesk.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 15000 });
  console.log("Desktop: Loader dissipé");

  // Calcul du top de l'Acte 4
  const climaxDeskTop = await pageDesk.evaluate(() => {
    const s = document.querySelector('section[aria-label="Climax Burger 3D"]');
    return s ? s.getBoundingClientRect().top + window.scrollY : 9650;
  });

  console.log(`Desktop: Scroll vers Acte 4 (target ~${climaxDeskTop}px)...`);
  while (true) {
    const scrollY = await pageDesk.evaluate(() => window.scrollY);
    if (scrollY >= climaxDeskTop + 50) break;
    await pageDesk.mouse.wheel(0, 400);
    await pageDesk.waitForTimeout(60);
  }

  // Attente complète de la chute du burger (1.5s) + stabilisation R3F
  console.log("Desktop: Attente de la chute 3D bounce.out vers y: -2.0...");
  await pageDesk.waitForTimeout(2500);

  // Audit précis du Header et de l'espace dégagé
  const deskAudit = await pageDesk.evaluate(() => {
    const header = document.querySelector("header");
    const centralText = document.querySelector('[data-testid="climax-text-content"] h2');
    const headerRect = header?.getBoundingClientRect();
    const centralTextRect = centralText?.getBoundingClientRect();

    // Vérifier si un point dans la navbar est cliquable et non intercepté
    const sampleX = window.innerWidth / 2;
    const sampleY = (headerRect?.top ?? 0) + (headerRect?.height ?? 60) / 2;
    const elAtNav = document.elementFromPoint(sampleX, sampleY);
    const isNavCovered = elAtNav ? !header?.contains(elAtNav) : false;

    return {
      headerRect: headerRect ? { top: headerRect.top, bottom: headerRect.bottom, height: headerRect.height } : null,
      centralTextRect: centralTextRect ? { top: centralTextRect.top, bottom: centralTextRect.bottom } : null,
      isNavCovered,
      headerZIndex: header ? window.getComputedStyle(header).zIndex : null,
      distanceHeaderToTitle: (centralTextRect?.top ?? 0) - (headerRect?.bottom ?? 0),
    };
  });

  console.log("Desktop Header Audit:", deskAudit);
  if (deskAudit.isNavCovered) {
    throw new Error("ERREUR CRITIQUE: Le Header est recouvert par le Canvas ou un autre élément sur Desktop !");
  }

  const deskScreenshotPath = `${ARTIFACT_DIR}/screenshot-act4-desktop.png`;
  await pageDesk.screenshot({ path: deskScreenshotPath });
  console.log(`Capture Desktop sauvegardée: ${deskScreenshotPath}`);

  // Test switcher scroll
  console.log("Desktop: Scroll dans le switcher (Poulet braisé)...");
  for (let i = 0; i < 8; i++) {
    await pageDesk.mouse.wheel(0, 350);
    await pageDesk.waitForTimeout(80);
  }
  await pageDesk.waitForTimeout(1500);
  const deskSwitcherScreenshotPath = `${ARTIFACT_DIR}/screenshot-act4-switcher-desktop.png`;
  await pageDesk.screenshot({ path: deskSwitcherScreenshotPath });
  console.log(`Capture Switcher Desktop sauvegardée: ${deskSwitcherScreenshotPath}`);

  // 2. MOBILE RUN
  console.log("\n--- 2. MOBILE VIEWPORT (390x844) ---");
  const pageMob = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });

  await pageMob.goto("http://localhost:3001", { waitUntil: "domcontentloaded" });
  await pageMob.waitForFunction(() => !document.querySelector(".loader-container"), { timeout: 15000 });
  console.log("Mobile: Loader dissipé");

  const climaxMobTop = await pageMob.evaluate(() => {
    const s = document.querySelector('section[aria-label="Climax Burger 3D"]');
    return s ? s.getBoundingClientRect().top + window.scrollY : 9000;
  });

  console.log(`Mobile: Scroll vers Acte 4 (target ~${climaxMobTop}px)...`);
  while (true) {
    const scrollY = await pageMob.evaluate(() => window.scrollY);
    if (scrollY >= climaxMobTop + 50) break;
    await pageMob.mouse.wheel(0, 350);
    await pageMob.waitForTimeout(60);
  }

  console.log("Mobile: Attente de la chute 3D bounce.out...");
  await pageMob.waitForTimeout(2500);

  const mobAudit = await pageMob.evaluate(() => {
    const header = document.querySelector("header");
    const centralText = document.querySelector('[data-testid="climax-text-content"] h2');
    const headerRect = header?.getBoundingClientRect();
    const centralTextRect = centralText?.getBoundingClientRect();

    const sampleX = window.innerWidth / 2;
    const sampleY = (headerRect?.top ?? 0) + (headerRect?.height ?? 60) / 2;
    const elAtNav = document.elementFromPoint(sampleX, sampleY);
    const isNavCovered = elAtNav ? !header?.contains(elAtNav) : false;

    return {
      headerRect: headerRect ? { top: headerRect.top, bottom: headerRect.bottom, height: headerRect.height } : null,
      centralTextRect: centralTextRect ? { top: centralTextRect.top, bottom: centralTextRect.bottom } : null,
      isNavCovered,
      headerZIndex: header ? window.getComputedStyle(header).zIndex : null,
      distanceHeaderToTitle: (centralTextRect?.top ?? 0) - (headerRect?.bottom ?? 0),
    };
  });

  console.log("Mobile Header Audit:", mobAudit);
  if (mobAudit.isNavCovered) {
    throw new Error("ERREUR CRITIQUE: Le Header est recouvert par le Canvas ou un autre élément sur Mobile !");
  }

  const mobScreenshotPath = `${ARTIFACT_DIR}/screenshot-act4-mobile.png`;
  await pageMob.screenshot({ path: mobScreenshotPath });
  console.log(`Capture Mobile sauvegardée: ${mobScreenshotPath}`);

  // Test switcher scroll mobile
  console.log("Mobile: Scroll dans le switcher...");
  for (let i = 0; i < 8; i++) {
    await pageMob.mouse.wheel(0, 350);
    await pageMob.waitForTimeout(80);
  }
  await pageMob.waitForTimeout(1500);
  const mobSwitcherScreenshotPath = `${ARTIFACT_DIR}/screenshot-act4-switcher-mobile.png`;
  await pageMob.screenshot({ path: mobSwitcherScreenshotPath });
  console.log(`Capture Switcher Mobile sauvegardée: ${mobSwitcherScreenshotPath}`);

  await browser.close();
  console.log("\n=== CONTRÔLE VISUEL ET STACKING CONTEXT RÉUSSI À 100% ===");
}

verify().catch((err) => {
  console.error("Échec vérification Playwright:", err);
  process.exit(1);
});
