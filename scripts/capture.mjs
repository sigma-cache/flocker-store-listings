import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const [platform = "ios", mode = "listing", route] = process.argv.slice(2);
const viewports = {
  ios: { width: 440, height: 956 },
  android: { width: 360, height: 640 },
};
if (!viewports[platform] || !["listing", "capture"].includes(mode)) {
  console.error(
    "Usage: node scripts/capture.mjs [ios|android] [listing|capture] [route]",
  );
  process.exit(1);
}
let playwright;
try {
  playwright = require(process.env.PLAYWRIGHT_MODULE || "playwright");
} catch {
  console.error(
    "Playwright is required for batch export. See README.md for setup.",
  );
  process.exit(1);
}
const pageUrl = new URL("../frontend/index.html", import.meta.url);
const output = resolve(
  process.env.FLOCKER_SHOT_DIR ||
    fileURLToPath(new URL("../app-previews/", import.meta.url)),
  platform,
  mode,
);
const sourceNotes = await readFile(
  new URL("assets/SOURCES.md", pageUrl),
  "utf8",
);
await mkdir(output, { recursive: true });

const browser = await playwright.chromium.launch(
  process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {},
);
try {
  const page = await browser.newPage({
    viewport: viewports[platform],
    deviceScaleFactor: 3,
    reducedMotion: "reduce",
  });
  await page.goto(pageUrl.href);
  const routes = await page.evaluate(() => window.flockerContent.listing);
  const shots = routes.filter((shot) => !route || shot.route === route);
  if (!shots.length) throw new Error(`Unknown listing route: ${route}`);
  for (const shot of shots) {
    const url = new URL(pageUrl);
    url.searchParams.set(mode, "1");
    url.searchParams.set("platform", platform);
    url.hash = shot.route;
    await page.goto(url.href);
    await page.locator("#screen").locator(":scope > *").first().waitFor();
    const images = await page.evaluate(async (activeRoute) => {
      await document.fonts.ready;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const id = activeRoute.startsWith("feed/")
        ? activeRoute.split("/")[1]
        : undefined;
      const root = id
        ? [...document.querySelectorAll("[data-card]")].find(
            (item) => item.dataset.card === id,
          )
        : document.querySelector("#screen");
      const screenImages = [...root.querySelectorAll("img[src]")];
      await Promise.all(screenImages.map((img) => img.decode()));
      return [
        ...new Set(
          screenImages
            .filter((img) => {
              const rect = img.getBoundingClientRect();
              return (
                rect.height > 0 &&
                rect.bottom > 0 &&
                rect.top < window.innerHeight
              );
            })
            .map((img) =>
              img.getAttribute("src").startsWith("data:")
                ? "Embedded replacement photo"
                : img.getAttribute("src"),
            ),
        ),
      ];
    }, shot.route);
    const name = shot.route.replaceAll("/", "-");
    await page.screenshot({
      path: resolve(output, `${name}.png`),
      animations: "disabled",
    });
    const credits = images.map((src) => {
      const asset = src.replace(/^assets\//, "");
      const pexels = /^people\/(\d+)\.jpg$/.exec(asset);
      if (pexels)
        return `- ${src} — Pexels photo https://www.pexels.com/photo/${pexels[1]}/ · https://www.pexels.com/license/`;
      const recorded = sourceNotes
        .split("\n")
        .find((line) => line.startsWith("|") && line.includes(`\`${asset}\``));
      if (recorded)
        return `- ${src} — ${recorded
          .split("|")
          .slice(2, 4)
          .map((part) => part.trim())
          .join(" · ")}`;
      return `- ${src} — Add the provider, original source URL, terms and permission record if this is a replacement.`;
    });
    const record = [
      shot.headline,
      "",
      shot.description,
      "",
      `Screen: ${shot.route}`,
      `Mode: ${mode}`,
      `Size: ${viewports[platform].width * 3} × ${viewports[platform].height * 3}`,
      "",
      `Photo notes: ${shot.images}`,
      "",
      "Visible image sources",
      ...credits,
      "",
    ].join("\n");
    await writeFile(resolve(output, `${name}.txt`), record);
    console.log(`${name}.png`);
  }
  console.log(`Wrote ${shots.length} PNGs and source notes to ${output}`);
} finally {
  await browser.close();
}
