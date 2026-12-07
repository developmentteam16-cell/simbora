import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const baseURL = (process.env.QA_BASE_URL || "http://127.0.0.1:3000").replace(
  /\/$/,
  "",
);
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
const errors = [],
  writes = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("request", (r) => {
  // The workstation antivirus injects its own telemetry into Chrome; it is not application traffic.
  if(new URL(r.url()).hostname.endsWith('.kaspersky-labs.com'))return;
  if (!["GET", "HEAD"].includes(r.method())) writes.push(r.url());
});
await page.addInitScript(() => {
  window.__whatsappTarget = "";
  window.open = (url) => {
    window.__whatsappTarget = String(url);
    return null;
  };
});
async function handoff(expected) {
  await page
    .getByRole("button", { name: "Continue in WhatsApp", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Finish your enquiry in WhatsApp." })
    .waitFor();
  const url = new URL(await page.evaluate(() => window.__whatsappTarget));
  assert.equal(url.hostname, "wa.me");
  assert.equal(url.pathname, "/917207887445");
  for (const text of expected)
    assert.ok(url.searchParams.get("text").includes(text), text);
  assert.equal(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
    0,
  );
}
async function fill(values) {
  for (const [name, value] of Object.entries(values))
    await page.locator(`[name=${name}]`).fill(value);
}
try {
  await page.goto(baseURL + "/", { waitUntil: "networkidle" });
  assert.equal(await page.getByText(/Demo mode/i).count(), 0);
  const boxes = await page.evaluate(() => ({
    search: document.querySelector(".search-widget").getBoundingClientRect()
      .top,
    caption: document.querySelector(".hero-location").getBoundingClientRect()
      .bottom,
    actions: document.querySelector(".hero-actions").getBoundingClientRect()
      .bottom,
    image: document.querySelector(".hero-photo").naturalWidth,
  }));
  assert.ok(boxes.caption < boxes.search - 10);
  assert.ok(boxes.actions < boxes.search - 10);
  assert.ok(boxes.image > 0);
  await page.screenshot({ path: "qa-whatsapp-desktop.png", fullPage: true });
  await page.locator(".search-widget input[name=location]").fill("Hyderabad");
  await page.locator(".search-widget button").click();
  await page.waitForURL("**/properties/**");
  await page.waitForTimeout(400);
  assert.equal(await page.locator(".property-card").count(), 4);
  await page.locator(".property-card h3").first().click();
  await page.locator(".detail-title").waitFor();
  const title = await page.locator(".detail-title").innerText();
  assert.ok(await page.locator("[name=reference]").inputValue());
  await fill({
    name: "Property Buyer",
    phone: "9876543210",
    location: "Hyderabad",
  });
  await page.locator("[name=consent]").check();
  await handoff(["Property Buyer", title, "Property reference: VP-"]);
  await page.goto(baseURL + "/buy/");
  await fill({
    name: "Example Buyer",
    phone: "9876543210",
    location: "Hyderabad",
    budget: "₹50 Lac – ₹1 Cr",
  });
  await page.locator("[name=consent]").check();
  await handoff(["buy enquiry", "Example Buyer", "₹50 Lac – ₹1 Cr"]);
  await page.goto(baseURL + "/sell/");
  await fill({ name: "Example Seller", phone: "9876543210" });
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await fill({
    title: "Example plot",
    location: "Shankarpally",
    city: "Hyderabad",
    district: "Rangareddy",
    state: "Telangana",
    address: "Only shared in WhatsApp",
    pin: "500001",
    area: "2400",
    price: "7200000",
  });
  await page.locator("[name=type]").selectOption("Residential Plots");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  assert.ok(await page.locator(".submission-review").innerText());
  assert.equal(await page.locator("input[type=file]").count(), 0);
  await page.locator("[name=consent]").check();
  await handoff([
    "sell enquiry",
    "Example plot",
    "2400 sq ft",
    "Only shared in WhatsApp",
    "7200000",
  ]);
  await page.goto(baseURL + "/contact/");
  await fill({
    name: "Example Contact",
    phone: "9876543210",
    location: "Chennai",
    requirements: "Please call me",
  });
  await page.locator("[name=consent]").check();
  await handoff(["general enquiry", "Example Contact", "Please call me"]);
  await page.goto(baseURL + "/contact/?kind=Site+Visit&id=VP-1001");
  await page.waitForTimeout(300);
  assert.equal(await page.locator("[name=reference]").inputValue(), "VP-1001");
  await fill({
    name: "Example Visitor",
    phone: "9876543210",
    location: "Hyderabad",
    date: "2099-01-01",
  });
  await page.locator("[name=consent]").check();
  await handoff([
    "site visit enquiry",
    "Property reference: VP-1001",
    "2099-01-01",
  ]);
  await page.goto(baseURL + "/properties/");
  await page.locator(".save").first().click();
  assert.equal(await page.locator(".save.saved").count(), 1);
  await page.reload();
  await page.waitForTimeout(200);
  assert.equal(await page.locator(".save.saved").count(), 0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(baseURL + "/", { waitUntil: "networkidle" });
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  await page.screenshot({ path: "qa-whatsapp-mobile.png", fullPage: true });
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Sell", exact: true })
    .click();
  await page.waitForURL("**/sell/");
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    true,
  );
  assert.equal(await page.locator("input[type=file]").count(), 0);
  assert.equal(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
    0,
  );
  assert.equal((await page.context().cookies()).length, 0);
  assert.deepEqual(writes, []);
  assert.deepEqual(errors, []);
  console.log(
    "PASS: WhatsApp buyer/seller/general/visit/property handoffs, hero/search spacing, no HTTP writes, uploads, browser storage or cookies, and responsive navigation. No messages were sent.",
  );
} finally {
  await browser.close();
}
