import { spawn } from "node:child_process";
import { stat, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout } from "node:timers/promises";
import { runInNewContext } from "node:vm";
import { editorIdentity } from "./editor-protocol.mjs";
import { launchRenderer } from "./render-shot.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const previews = resolve(process.env.FLOCKER_SHOT_DIR || join(root, "app-previews"));
const identity = editorIdentity(root, previews);
const port = Number(process.env.FLOCKER_EDITOR_PORT || 4173);
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const require = createRequire(import.meta.url);
const env = { ...process.env, FLOCKER_SHOT_DIR: previews };
const openWindow = !process.argv.includes("--no-open");

function run(command, args, signal) {
  const child = spawn(command, args, {
    cwd: root,
    env,
    stdio: "inherit",
    signal,
    shell: process.platform === "win32" && command === npm,
  });
  return new Promise((resolve, reject) => {
    child.once("error", (error) => {
      if (error.name !== "AbortError") reject(error);
    });
    child.once("exit", (code, reason) => {
      if (code === 0 || signal?.aborted) resolve();
      else reject(new Error(`${command} ${args.join(" ")} exited with ${reason || code}.`));
    });
  });
}

async function fileTime(path) {
  try {
    const info = await stat(path);
    return info.isFile() ? info.mtimeMs : 0;
  } catch (error) {
    if (error.code === "ENOENT") return 0;
    throw error;
  }
}

async function checkPhotos() {
  const context = { window: {} };
  runInNewContext(await readFile(join(root, "frontend/content.js"), "utf8"), context);
  const data = context.window.flockerContent;
  const photos = [...new Set([
    ...Object.values(data.people).flatMap((person) => [person.photo, person.profilePhoto]),
    ...[...data.events, ...data.posts].flatMap((item) => item.images),
  ].filter((photo) => photo?.startsWith("assets/")))];
  const files = photos.map((photo) => join(root, "frontend", photo));
  const times = await Promise.all(files.map(fileTime));
  const missing = photos.filter((_, index) => !times[index]);
  if (missing.length) {
    throw new Error(`Missing listing photos: ${missing.join(", ")}. Use a complete checkout of the Flocker listings repo.`);
  }
  return { data, times };
}

async function ensureRenderer() {
  try {
    require.resolve(process.env.PLAYWRIGHT_MODULE || "playwright");
  } catch (error) {
    if (error.code !== "MODULE_NOT_FOUND" || process.env.PLAYWRIGHT_MODULE) throw error;
    console.log("Installing the local screenshot renderer…");
    await run(npm, ["ci", "--no-audit", "--no-fund", "--ignore-scripts"]);
  }
  try {
    const browser = await launchRenderer();
    await browser.close();
  } catch (error) {
    if (process.env.CHROME_BIN || !error.message.includes("Executable doesn't exist")) throw error;
    console.log("Installing Chromium for PNG export…");
    const cli = join(require.resolve((process.env.PLAYWRIGHT_MODULE || "playwright") + "/package.json"), "..", "cli.js");
    await run(process.execPath, [cli, "install", "chromium"]);
  }
}

async function ensureGallery(data, photoTimes) {
  const platforms = ["ios", "android"];
  const routes = data.listing.map(({ route }) => route.replaceAll("/", "-"));
  const inputs = await Promise.all([
    "content.js", "index.html", "preview.js", "views.js", "style.css", "views.css",
    "cast.js", "icons.js", "native-icons.js", "assets/SOURCES.md",
  ].map((file) => fileTime(join(root, "frontend", file))));
  const galleryInputs = await Promise.all(
    ["review.html", "review.mjs"].map((file) => fileTime(join(root, "scripts", file))),
  );
  const rendererInputs = await Promise.all(
    ["scripts/capture.mjs", "scripts/render-shot.mjs", "package-lock.json"]
      .map((file) => fileTime(join(root, file))),
  );
  const newestPhotoOrScreen = Math.max(...inputs, ...rendererInputs, ...photoTimes);
  const galleryTime = Math.min(...await Promise.all(
    ["index.html", "review-images.js"].map((file) => fileTime(join(previews, file))),
  ));
  let rebuildGallery = galleryTime < Math.max(newestPhotoOrScreen, ...galleryInputs);
  for (const platform of platforms) {
    const directory = join(previews, platform, "listing");
    const outputTimes = await Promise.all(routes.flatMap((route) => [
      fileTime(join(directory, route + ".png")),
      fileTime(join(directory, "license", route + ".txt")),
    ]));
    if (outputTimes.some((time) => time < newestPhotoOrScreen)) {
      console.log(`Preparing ${platform === "ios" ? "iPhone" : "Android"} thumbnails and review images…`);
      await run(process.execPath, ["scripts/capture.mjs", platform, "listing"]);
      rebuildGallery = true;
    } else if (outputTimes.some((time) => time > galleryTime)) {
      rebuildGallery = true;
    }
  }
  if (rebuildGallery) await run(process.execPath, ["scripts/review.mjs"]);
}

async function probe(url) {
  const response = await fetch(new URL("/api/status", url), { signal: AbortSignal.timeout(500) }).catch(() => null);
  if (!response) return "offline";
  const status = response.ok ? await response.json().catch(() => null) : null;
  return status?.identity === identity ? "editor" : "in use";
}

async function openBrowser(url) {
  console.log(`Open the listing editor at ${url}`);
  if (!openWindow) return;
  const commands = {
    darwin: ["open", url],
    win32: ["rundll32", "url.dll,FileProtocolHandler", url],
    linux: ["xdg-open", url],
  };
  const command = commands[process.platform];
  if (command) {
    try {
      await run(command[0], command.slice(1));
    } catch {
      console.log("Open the address above in your browser.");
    }
  }
}

async function main() {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Choose a valid FLOCKER_EDITOR_PORT.");
  }
  const url = `http://127.0.0.1:${port}/`;
  const existing = await probe(url);
  if (existing === "in use") {
    throw new Error(`Port ${port} is in use by another checkout, an older editor, or another tool. Close that server or set FLOCKER_EDITOR_PORT to an unused port.`);
  }
  const { data, times } = await checkPhotos();
  await ensureRenderer();
  await ensureGallery(data, times);
  if (existing === "editor") {
    await openBrowser(url);
    return;
  }

  const lifetime = new AbortController();
  const stop = () => lifetime.abort();
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  let stopped = false;
  let failure;
  const editor = run(process.execPath, ["scripts/editor.mjs"], lifetime.signal).catch((error) => {
    failure = error;
  }).finally(() => { stopped = true; });
  try {
    for (let attempt = 0; attempt < 20 && !stopped && !lifetime.signal.aborted; attempt++) {
      if (await probe(url) === "editor") {
        await openBrowser(url);
        await editor;
        if (failure) throw failure;
        return;
      }
      await setTimeout(200);
    }
    if (!lifetime.signal.aborted) {
      throw failure || new Error(`The editor did not respond at ${url}.`);
    }
  } finally {
    stop();
    await editor;
    process.off("SIGINT", stop);
    process.off("SIGTERM", stop);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
