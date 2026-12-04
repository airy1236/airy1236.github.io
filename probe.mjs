import { chromium } from "playwright-core";
const b = await chromium.launch({ channel: "msedge", headless: true });
const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
const errs = [];
p.on("dialog", (d) => d.accept());
p.on("pageerror", (e) => errs.push(e.message));
await p.goto("http://127.0.0.1:4173", { waitUntil: "networkidle" });
await p.waitForTimeout(800);

// open the sampler and check the folder strip + preview
await p.locator("#fileList .doc", { hasText: "Sampler" }).first().click();
await p.waitForTimeout(2500);
console.log("docPath:", await p.locator("#docPath").innerText());
console.log("files strip:", await p.locator("#assetCount").innerText());
console.log("chips:", await p.locator("#assetList .asset").count());
const thumbs = await p.locator("#assetList img.thumb").evaluateAll((els) => els.map((el) => [el.complete, el.naturalWidth]));
console.log("thumbs:", JSON.stringify(thumbs));
const frame = p.frameLocator("#frame");
console.log("frames:", await frame.locator(".frame").count());
await p.waitForTimeout(1500);
console.log("model canvases:", await frame.locator("figure.frame-model canvas").count());
console.log("img loaded in preview:", await frame.locator("img").evaluateAll((els) => els.filter((el) => el.naturalWidth > 0).length));
await p.screenshot({ path: "studio-sampler.png" });

// upload through the UI
await p.click("#uploadBtn");
await p.waitForTimeout(600);
console.log("dialog files:", await p.locator("#uploadFiles .change").count());
await p.fill("#commitMsg", "feat(content): move sampler media into its entry folder");
await p.click('#upload button[value="go"]');
await p.waitForTimeout(1500);
console.log("output open:", await p.locator("#output").evaluate((el) => el.open));
const out = (await p.locator("#outputText, #output pre, #output").first().innerText()).replace(/\n{2,}/g, "\n");
console.log("--- output ---\n" + out.slice(0, 900));
console.log("errors:", errs.length ? errs.join(" | ") : "none");
await b.close();
