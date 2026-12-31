import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { deviceScaleFactor, launchRenderer, openRenderPage, renderShot, viewports } from "./render-shot.mjs";

const [platform = "ios", mode = "listing", route] = process.argv.slice(2);
if (!viewports[platform] || !["listing", "capture"].includes(mode)) {
  console.error(
    "Usage: node scripts/capture.mjs [ios|android] [listing|capture] [route]",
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
const notesDirectory = mode === "listing" ? resolve(output, "license") : output;
await mkdir(notesDirectory, { recursive: true });

const browser = await launchRenderer();
try {
  const page = await openRenderPage(browser, platform);
  await page.goto(pageUrl.href);
  const routes = await page.evaluate(() => window.flockerContent.listing);
  const shots = routes.filter((shot) => !route || shot.route === route);
  if (!shots.length) throw new Error(`Unknown listing route: ${route}`);
  for (const shot of shots) {
    const name = shot.route.replaceAll("/", "-");
    const { images } = await renderShot(page, pageUrl, {
      platform,
      mode,
      route: shot.route,
      path: resolve(output, `${name}.png`),
    });
    const credits = images.map((src) => {
      const asset = src.replace(/^assets\//, "");
      const pexels = /^people\/(\d+)\.jpg$/.exec(asset);
      const recorded = sourceNotes
        .split("\n")
        .find((line) => line.startsWith("|") && line.includes(`\`${asset}\``));
      if (recorded)
        return `- ${src} — ${recorded
          .split("|")
          .slice(2, 4)
          .map((part) => part.trim())
          .join(" · ")}`;
      if (pexels)
        return `- ${src} — Pexels photo https://www.pexels.com/photo/${pexels[1]}/ · https://www.pexels.com/license/`;
      return `- ${src} — Add the provider, original source URL, terms and permission record if this is a replacement.`;
    });
    const record = [
      shot.headline,
      "",
      shot.description,
      "",
      `Screen: ${shot.route}`,
      `Mode: ${mode}`,
      `Size: ${viewports[platform].width * deviceScaleFactor} × ${viewports[platform].height * deviceScaleFactor}`,
      "",
      `Photo notes: ${shot.images}`,
      "",
      "Visible image sources",
      ...credits,
      "",
    ].join("\n");
    await writeFile(resolve(notesDirectory, `${name}.txt`), record);
    console.log(`${name}.png`);
  }
  console.log(`Wrote ${shots.length} PNGs and source notes to ${output}`);
} finally {
  await browser.close();
}
