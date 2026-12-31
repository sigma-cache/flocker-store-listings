import { randomUUID } from "node:crypto";
import { mkdir, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { editorIdentity } from "./editor-protocol.mjs";
import { listingCast, rebaseDraft, unavailableCastIds } from "./draft.mjs";
import { launchRenderer, MissingPhotosError, openRenderPage, renderShot, viewports } from "./render-shot.mjs";

const host = "127.0.0.1";
const port = Number(process.env.FLOCKER_EDITOR_PORT || 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("FLOCKER_EDITOR_PORT must be a port number from 1 to 65535.");

const origin = `http://${host}:${port}`;
const frontend = fileURLToPath(new URL("../frontend/", import.meta.url));
const output = resolve(
  process.env.FLOCKER_SHOT_DIR || fileURLToPath(new URL("../app-previews/", import.meta.url)),
);
const identity = editorIdentity(resolve(frontend, ".."), output);
const draftPath = resolve(output, "editor-draft.json");
const maxBody = 32 * 1024 * 1024;
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  if (request.headers.origin !== origin)
    throw new RequestError(403, "Open the editor directly on its local address to make changes.");
  if (request.headers["content-type"]?.split(";")[0] !== "application/json")
    throw new RequestError(415, "Send the editor draft as JSON.");

  const chunks = [];
  let bytes = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > maxBody) {
      request.resume();
      throw new RequestError(413, "The draft exceeds 32 MB. Use smaller replacement photos.");
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new RequestError(400, "The editor draft is not valid JSON.");
  }
}

function requireDraft(content) {
  if (
    !content ||
    typeof content.me !== "string" ||
    !content.people?.[content.me] ||
    !Array.isArray(content.events) ||
    !Array.isArray(content.posts) ||
    !Array.isArray(content.listing) ||
    !content.initial
  ) throw new RequestError(400, "This file does not contain a Flocker listing draft.");
  return content;
}

async function loadDraft() {
  try {
    return JSON.parse(await readFile(draftPath, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

async function missingDraftPhotos(content) {
  const peoplePhotos = Object.values(content.people).flatMap((person) => [person.photo, person.profilePhoto]);
  const scenes = [...content.events, ...content.posts].flatMap((record) => record.images || []);
  const sources = new Set([...peoplePhotos, ...scenes].filter((src) => typeof src === "string" && src && !src.startsWith("data:")));
  const root = await realpath(frontend);
  const missing = await Promise.all([...sources].map(async (src) => {
    try {
      const url = new URL(src, origin);
      if (url.origin === origin) {
        const path = await realpath(resolve(root, "." + decodeURIComponent(url.pathname)));
        if (path.startsWith(root + sep) && (await stat(path)).isFile()) return null;
      }
    } catch (error) {
      if (!(error instanceof URIError || error instanceof TypeError || ["ENOENT", "ENOTDIR"].includes(error.code))) throw error;
    }
    return src;
  }));
  return missing.filter(Boolean);
}

async function openDraft() {
  const saved = await loadDraft();
  if (saved === null) return null;
  if (saved.version !== 1) {
    const content = requireDraft(saved);
    return { content, legacy: true, missingPhotos: await missingDraftPhotos(content) };
  }

  const source = await readFile(resolve(frontend, "content.js"), "utf8");
  const scope = { window: {} };
  runInNewContext(source, scope, { filename: "content.js", timeout: 1_000 });
  const defaults = requireDraft(JSON.parse(JSON.stringify(scope.window.flockerContent)));
  const base = requireDraft(saved.base);
  const edited = requireDraft(saved.content);
  const result = rebaseDraft({ base, content: edited }, defaults);
  const cast = [...result.content.events, ...result.content.posts, ...result.content.listing];
  const missingIds = new Set(cast.flatMap((record) => [...unavailableCastIds(record, result.content.people)]));
  const missingFaces = Object.fromEntries([...missingIds].map((id) => [id, edited.people[id]?.name || base.people[id]?.name || id]));
  return { ...result, missingFaces, missingPhotos: await missingDraftPhotos(result.content) };
}

async function saveDraft(input) {
  const content = input?.version === 1
    ? { version: 1, base: requireDraft(input.base), content: requireDraft(input.content) }
    : requireDraft(input);
  await mkdir(output, { recursive: true });
  const temporaryPath = resolve(output, `editor-draft.${randomUUID()}.tmp`);
  try {
    await writeFile(temporaryPath, JSON.stringify(content), { mode: 0o600 });
    await rename(temporaryPath, draftPath);
  } finally {
    await rm(temporaryPath, { force: true });
  }
}

async function exportPng(input) {
  const { platform, route } = input ?? {};
  const content = requireDraft(input?.content);
  if (
    !Object.hasOwn(viewports, platform) ||
    typeof route !== "string" ||
    !/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(route) ||
    !content.listing.some((shot) => shot?.route === route)
  ) throw new RequestError(400, "Choose a listing and a supported platform.");

  if (unavailableCastIds(listingCast(content, route), content.people).size)
    throw new RequestError(409, "A saved face is no longer available in this listing. Choose a replacement before downloading the PNG.");

  const browser = await launchRenderer();
  try {
    const page = await openRenderPage(browser, platform);
    page.setDefaultTimeout(10_000);
    page.setDefaultNavigationTimeout(10_000);
    await page.context().route("**/*", (intercept) => {
      const request = intercept.request();
      const url = new URL(request.url());
      if (
        url.origin !== origin ||
        request.method() !== "GET" ||
        url.pathname.startsWith("/api/") ||
        url.pathname.startsWith("/app-previews/")
      ) return intercept.abort();
      if (url.pathname === "/content.js") {
        return intercept.fulfill({
          contentType: "text/javascript; charset=utf-8",
          body: `window.flockerContent = ${JSON.stringify(content)};\n`,
        });
      }
      return intercept.continue();
    });
    return await renderShot(page, new URL("/index.html", origin), {
      platform,
      mode: "listing",
      route,
    });
  } catch (error) {
    if (error instanceof MissingPhotosError) throw new RequestError(409, error.message);
    console.error("PNG export failed:", error.message);
    throw new RequestError(500, "The PNG could not be rendered. Check that the selected photos are available.");
  } finally {
    await browser.close();
  }
}

async function readStatic(pathname) {
  const gallery = pathname.startsWith("/app-previews/");
  const root = gallery ? output : resolve(frontend);
  const relative = gallery
    ? pathname.slice("/app-previews/".length) || "index.html"
    : pathname.slice(1) || "edit.html";
  const type = mimeTypes[extname(relative).toLowerCase()];
  if (!type) throw new RequestError(404, "File not found.");

  try {
    const file = await realpath(resolve(root, relative));
    if (!file.startsWith((await realpath(root)) + sep))
      throw new RequestError(404, "File not found.");
    return { file: await readFile(file), type, gallery };
  } catch (error) {
    if (["ENOENT", "ENOTDIR", "EISDIR"].includes(error.code))
      throw new RequestError(404, "File not found.");
    throw error;
  }
}

const server = createServer(async (request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");
  try {
    if (request.headers.host !== `${host}:${port}`)
      throw new RequestError(403, "Use the editor's local address.");
    const pathname = decodeURIComponent(new URL(request.url, origin).pathname);
    if (pathname === "/api/status" && request.method === "GET") {
      json(response, 200, { identity });
    } else if (pathname === "/api/draft" && request.method === "GET") {
      json(response, 200, await openDraft());
    } else if (pathname === "/api/draft" && request.method === "PUT") {
      await saveDraft(await readJson(request));
      response.writeHead(204).end();
    } else if (pathname === "/api/png" && request.method === "POST") {
      const input = await readJson(request);
      const { png } = await exportPng(input);
      response.writeHead(200, {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${input.platform}-${input.route.replaceAll("/", "-")}.png"`,
      }).end(png);
    } else if (request.method === "GET" && !pathname.startsWith("/api/")) {
      const { file, type, gallery } = await readStatic(pathname);
      if (!gallery && type.startsWith("text/html")) {
        response.setHeader(
          "Content-Security-Policy",
          "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'self'; object-src 'none'",
        );
      }
      response.writeHead(200, { "Content-Type": type }).end(file);
    } else {
      throw new RequestError(404, "Page not found.");
    }
  } catch (error) {
    if (error instanceof RequestError) json(response, error.status, { error: error.message });
    else if (error instanceof URIError) json(response, 400, { error: "Invalid file path." });
    else {
      console.error(error.message);
      json(response, 500, { error: "The editor could not complete the request. Check its terminal output." });
    }
  }
});

server.listen(port, host, () => console.log(`Flocker listing editor: ${origin}/`));
