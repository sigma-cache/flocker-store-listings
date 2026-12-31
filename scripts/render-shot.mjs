import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

export const viewports = {
  ios: { width: 440, height: 956 },
  android: { width: 360, height: 640 },
};
export const deviceScaleFactor = 3;

export function launchRenderer() {
  let playwright;
  try {
    playwright = require(process.env.PLAYWRIGHT_MODULE || "playwright");
  } catch (error) {
    throw new Error("Playwright is required for PNG export. See README.md for setup.", {
      cause: error,
    });
  }
  return playwright.chromium.launch(
    process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {},
  );
}

export function openRenderPage(browser, platform) {
  return browser.newPage({
    viewport: viewports[platform],
    deviceScaleFactor,
    reducedMotion: "reduce",
  });
}

export class MissingPhotosError extends Error {
  constructor(names) {
    super(`Could not open ${names.length === 1 ? "photo" : "photos"}: ${names.join(", ")}. Choose a replacement in the editor.`);
  }
}

export async function renderShot(page, pageUrl, { platform, mode, route, path }) {
  const url = new URL(pageUrl);
  url.searchParams.set(mode, "1");
  url.searchParams.set("platform", platform);
  url.hash = route;
  await page.goto(url.href);
  await page.locator("#screen").locator(":scope > *").first().waitFor();
  const { images, missing } = await page.evaluate(async (activeRoute) => {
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
    const sourceName = (img) => {
      const src = img.getAttribute("src");
      if (src.startsWith("data:")) return "Embedded replacement photo";
      return src;
    };
    const outcomes = await Promise.allSettled(screenImages.map((img) => img.decode()));
    const missing = outcomes.flatMap((result, index) => result.status === "rejected"
      ? [sourceName(screenImages[index]).split(/[?#]/, 1)[0] || "Untitled photo"]
      : []);
    const images = screenImages.filter((img) => {
      const rect = img.getBoundingClientRect();
      return rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
    }).map(sourceName);
    return { images: [...new Set(images)], missing: [...new Set(missing)] };
  }, route);
  if (missing.length) throw new MissingPhotosError(missing);
  const png = await page.screenshot({ path, animations: "disabled" });
  return { images, png };
}
