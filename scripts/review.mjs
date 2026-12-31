import { readFile, stat, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const directory = resolve(
  process.argv[2] ||
    process.env.FLOCKER_SHOT_DIR ||
    fileURLToPath(new URL("../app-previews/", import.meta.url)),
);
const content = await readFile(
  new URL("../frontend/content.js", import.meta.url),
  "utf8",
);
const context = { window: {} };
runInNewContext(content, context, { filename: "content.js", timeout: 1000 });

async function exists(file) {
  try {
    return (await stat(resolve(directory, file))).isFile();
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
}

const platforms = [
  { id: "ios", name: "iPhone" },
  { id: "android", name: "Android" },
];
const variants = context.window.flockerContent.listing;
const categories = {
  feed: "Event feed",
  post: "Posts",
  event: "Event details & RSVP",
  profile: "Profile",
  friends: "Friends",
  inbox: "Inbox & chat",
  chat: "Inbox & chat",
  review: "Reviews",
};
const groups = await Promise.all(
  platforms.map(async (platform) => {
    const shots = await Promise.all(
      variants.map(async (variant) => {
        const id = variant.route.replaceAll("/", "-");
        const base = platform.id + "/listing/" + id;
        const image = base + ".png";
        if (!(await exists(image))) return null;
        const licenseNotes = platform.id + "/listing/license/" + id + ".txt";
        const notes = (await exists(licenseNotes)) ? licenseNotes : base + ".txt";
        const noteText = (await exists(notes))
          ? await readFile(resolve(directory, notes), "utf8")
          : "";
        const lines = noteText.split(/\r?\n/);
        return {
          id,
          route: variant.route,
          image,
          category: categories[variant.route.split("/")[0]] ?? "Other",
          headline: lines[0] || variant.headline,
          description: lines[2] || variant.description,
          size: lines.find((line) => line.startsWith("Size: "))?.slice(6) || "",
          notes: noteText,
        };
      }),
    );
    return { ...platform, shots: shots.filter(Boolean) };
  }),
);
const available = groups.filter((group) => group.shots.length);
if (!available.length) {
  throw new Error(
    "No listing PNGs found in " +
      directory +
      ". Run scripts/capture.mjs in listing mode first.",
  );
}
const template = await readFile(
  new URL("review.html", import.meta.url),
  "utf8",
);
const data = JSON.stringify(available).replaceAll("<", "\\u003c");
const destination = resolve(directory, "index.html");
const slot =
  /(<script id="shots" type="application\/json">)\s*\[\]\s*(<\/script>)/;
if (!slot.test(template))
  throw new Error("The gallery template is missing its screenshot data slot.");
const images = {};
for (const group of available) {
  for (const shot of group.shots) {
    images[shot.image] = (
      await readFile(resolve(directory, shot.image))
    ).toString("base64");
  }
}
await writeFile(
  resolve(directory, "review-images.js"),
  "window.flockerReviewImages = " + JSON.stringify(images) + ";\n",
);
await writeFile(
  destination,
  template.replace(slot, (_, start, end) => start + data + end),
);
console.log(
  "Wrote " +
    destination +
    " with " +
    available.reduce((sum, group) => sum + group.shots.length, 0) +
    " previews.",
);
