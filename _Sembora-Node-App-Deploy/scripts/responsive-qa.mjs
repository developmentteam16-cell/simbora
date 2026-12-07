const baseURL = process.env.QA_BASE_URL || "http://127.0.0.1:3000";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage();
const problems = [];
page.on("pageerror", (e) => problems.push(e.message));
try {
  for (const width of [
    320, 375, 390, 430, 600, 768, 820, 1024, 1280, 1440, 1920,
  ]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of [
      "/",
      "/properties/",
      "/buy/",
      "/sell/",
      "/contact/",
      "/about/",
      "/privacy/",
      "/admin/",
      "/properties/VP-1001/",
    ]) {
      await page.goto(`${baseURL}${route}`, { waitUntil: "load" });
      await page.waitForTimeout(80);
      const overflow = await page.evaluate(() => ({
        width: innerWidth,
        scroll: document.documentElement.scrollWidth,
        items: [...document.querySelectorAll("main *,header *,footer *")]
          .filter((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.width > 0 &&
              (r.right > innerWidth + 2 || r.left < -2) &&
              getComputedStyle(el).position !== "absolute"
            );
          })
          .slice(0, 5)
          .map((el) => ({ tag: el.tagName, cls: el.className })),
      }));
      if (overflow.scroll > width + 1)
        problems.push({ width, route, ...overflow });
    }
    console.log(`Checked all main routes at ${width}px`);
  }
  assert.deepEqual(problems, []);
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.goto(baseURL + "/", { waitUntil: "networkidle" });
  await page.screenshot({ path: "qa-redesign-desktop.png", fullPage: true });
  assert.equal(
    await page
      .locator(".hero h1")
      .evaluate((el) => getComputedStyle(el).fontFamily.includes("Manrope")),
    true,
  );
  assert.equal(
    await page
      .locator("body")
      .evaluate((el) => getComputedStyle(el).fontFamily.includes("Inter")),
    true,
  );
  assert.equal(
    new URL(await page.locator("a.whatsapp").getAttribute("href")).pathname,
    "/917207887445",
  );
  assert.ok((await page.locator('a[href="tel:+917207887445"]').count()) > 0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseURL + "/", { waitUntil: "networkidle" });
  await page.screenshot({ path: "qa-redesign-mobile.png", fullPage: true });
  await page.goto(baseURL + "/sell/");
  await page.screenshot({ path: "qa-redesign-form.png", fullPage: true });
  console.log(
    "PASS: 99 viewport/route combinations, new fonts, telephone and WhatsApp destinations.",
  );
} finally {
  await browser.close();
}
