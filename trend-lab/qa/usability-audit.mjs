import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const errors = [];
page.on("pageerror", error => errors.push(error.message));
page.on("console", message => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("response", response => {
  if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
});

await page.goto("http://127.0.0.1:8790/", { waitUntil: "networkidle" });
await page.evaluate(() => localStorage.clear());
await page.reload({ waitUntil: "networkidle" });

const pageAudit = async name => {
  await page.locator(`.nav-item[data-nav="${name}"]`).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `qa/usability-${name}-desktop.png`, fullPage: false });
  return page.evaluate(() => {
    const visible = node => {
      const style = getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
    };
    const smallText = [...document.querySelectorAll(".view.is-active *")]
      .filter(node => visible(node) && node.children.length === 0 && node.textContent.trim())
      .map(node => ({ text: node.textContent.trim().slice(0, 28), size: parseFloat(getComputedStyle(node).fontSize) }))
      .filter(item => item.size < 12);
    const targets = [...document.querySelectorAll(".view.is-active button, .view.is-active a")]
      .filter(visible)
      .map(node => {
        const rect = node.getBoundingClientRect();
        return { label: (node.innerText || node.getAttribute("aria-label") || "").trim().slice(0, 32), width: Math.round(rect.width), height: Math.round(rect.height) };
      });
    return {
      heading: document.querySelector(".view.is-active h1")?.textContent.trim(),
      smallTextCount: smallText.length,
      smallTextExamples: smallText.slice(0, 8),
      targetsUnder32: targets.filter(item => item.width < 32 || item.height < 32).slice(0, 12),
      targetCount: targets.length,
      overflow: document.documentElement.scrollWidth > innerWidth
    };
  });
};

const pages = {};
for (const name of ["overview", "signals", "inspiration", "audience", "sources"]) {
  pages[name] = await pageAudit(name);
}

await page.locator('.nav-item[data-nav="audience"]').click();
await page.waitForTimeout(600);
await page.screenshot({ path: "qa/usability-audience-desktop.png", fullPage: false });

await page.locator('.nav-item[data-nav="signals"]').click();
const signalTabs = {};
for (const tab of ["all", "rising", "steady", "watch"]) {
  const button = page.locator(`[data-signal-tab="${tab}"]`);
  const label = (await button.textContent()).trim();
  await button.click();
  signalTabs[tab] = { label, renderedRows: await page.locator("#signal-list .signal-row").count() };
}
await page.locator('[data-action="select-signal"]').first().click();
await page.locator('[data-action="signal-evidence"]').click();
const evidenceRecords = await page.locator(".evidence-record-list article").count();
await page.keyboard.press("Escape");
await page.locator('[data-action="save-signal"]').click();
const signalSavedLabel = (await page.locator('[data-action="save-signal"]').textContent()).trim();

await page.locator('.nav-item[data-nav="inspiration"]').click();
await page.locator("#library-search").fill("完全不存在的关键词");
const searchEmptyCount = await page.locator("#image-grid .image-card").count();
await page.locator("#library-search").fill("");
const searchClearedCount = await page.locator("#image-grid .image-card").count();
await page.reload({ waitUntil: "networkidle" });
await page.locator('.nav-item[data-nav="inspiration"]').click();
await page.locator("#image-grid").evaluate(node => node.scrollIntoView({ block: "start" }));
for (const image of await page.locator("#image-grid img").all()) {
  await image.scrollIntoViewIfNeeded();
}
await page.waitForTimeout(500);
const imageHealth = await page.locator("#image-grid img").evaluateAll(images => images.map(image => ({
  alt: image.alt,
  loaded: image.complete && image.naturalWidth > 0,
  width: image.naturalWidth,
  height: image.naturalHeight
})));

await page.locator('[data-action="import-url"]').click();
const modalInitiallyOpen = await page.locator(".modal").isVisible();
await page.keyboard.press("Escape");
const modalAfterEscape = await page.locator(".modal").count() > 0 && await page.locator(".modal").isVisible();

const pendingBefore = await page.locator('[data-review-filter="pending"]').click().then(() => page.locator("#image-grid .image-card").count());
await page.locator('[data-action="image-detail"]').first().click();
await page.locator('[data-action="review-image"][data-decision="approved"]').click();
const pendingAfter = await page.locator("#image-grid .image-card").count();

await page.locator('.nav-item[data-nav="sources"]').click();
const beforeSummary = await page.locator('[data-crawl-stat="evidence"]').first().textContent();
const beforeJobEvidence = await page.locator(".crawl-job-yield span:first-child b").evaluateAll(nodes => nodes.reduce((sum, node) => sum + Number(node.textContent), 0));
await page.locator('[data-action="run-crawl"]').click();
await page.waitForTimeout(1400);
const afterSummary = await page.locator('[data-crawl-stat="evidence"]').first().textContent();
const afterJobEvidence = await page.locator(".crawl-job-yield span:first-child b").evaluateAll(nodes => nodes.reduce((sum, node) => sum + Number(node.textContent), 0));
const failedJob = page.locator(".crawl-job", { hasText: "Future Snoops" });
const failedStatusBefore = (await failedJob.locator(".crawl-status").textContent()).trim();
await failedJob.locator('[data-action="job-detail"]').click();
const retryVisible = await page.locator('[data-action="retry-job"]').isVisible();
await page.locator('[data-action="retry-job"]').click();
await page.waitForTimeout(1000);
const failedStatusAfter = (await failedJob.locator(".crawl-status").textContent()).trim();

await page.setViewportSize({ width: 390, height: 844 });
await page.reload({ waitUntil: "networkidle" });
await page.locator('[data-action="toggle-mobile-nav"]').click();
const mobileMenuVisible = await page.locator("#primary-navigation").isVisible();
await page.screenshot({ path: "qa/usability-mobile-nav.png", fullPage: false });
const mobile = await page.evaluate(() => {
  const nav = document.querySelector(".nav-list");
  const targets = [...document.querySelectorAll("header button, header input")].map(node => {
    const rect = node.getBoundingClientRect();
    return { label: (node.innerText || node.getAttribute("aria-label") || "").trim().slice(0, 24), width: Math.round(rect.width), height: Math.round(rect.height) };
  }).filter(item => item.width > 0 && item.height > 0);
  return {
    viewportOverflow: document.documentElement.scrollWidth > innerWidth,
    navOverflow: nav.scrollWidth > nav.clientWidth,
    menuOpen: nav.classList.contains("is-open"),
    navClientWidth: nav.clientWidth,
    navScrollWidth: nav.scrollWidth,
    headerTargetsUnder44: targets.filter(item => item.width < 44 || item.height < 44)
  };
});

const duplicateIds = await page.evaluate(() => {
  const ids = [...document.querySelectorAll("[id]")].map(node => node.id);
  return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
});

console.log(JSON.stringify({
  pages,
  signalTabs,
  signalEvidence: { evidenceRecords, signalSavedLabel },
  search: { searchEmptyCount, searchClearedCount },
  imageHealth,
  modal: { modalInitiallyOpen, modalAfterEscape },
  review: { pendingBefore, pendingAfter },
  collection: { beforeSummary, beforeJobEvidence, afterSummary, afterJobEvidence },
  retry: { failedStatusBefore, retryVisible, failedStatusAfter },
  mobile: { ...mobile, mobileMenuVisible },
  duplicateIds,
  errors
}, null, 2));

await browser.close();
