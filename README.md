# Flocker App Store screenshot kit

Open [frontend/index.html](frontend/index.html) in Chrome or Safari. The preview and editor work from local files and use fictional demo accounts and activity.

For a fresh clone, copy the handoff’s `assets/events/` and `assets/people/` directories into `frontend/assets/`. The public repository includes the code, interface graphics, fonts, and [source notes](frontend/assets/SOURCES.md). The event photos and portraits stay in the local checkout.

## Project layout

- `frontend/` holds the offline preview, editor, editable content, and browser assets.
- `scripts/` holds the screenshot exporter and the desktop review gallery builder.
- `photo-library/` holds the local selections and purchase records.
- `app-previews/` holds generated PNGs and their image notes.

## Choose a screen

- **Events** use a shared feed-card layout. Golden Hour Pool Party is live, Taco Tuesday is an invitation, Rooftop Soccer requests approval, and Campfire & Guitar has ended. Each card links to its event details and guest list. Scroll the feed or use the left-hand picker.
- **Posts** use a shared layout with a different photo and caption for each gathering. These are moments from past gatherings. The campfire recap also links to its ended event. Posts have likes and comments. Events have RSVPs.
- **Other screenshots** include Profile with Attending and Saved, Friends, Inbox with Activity and Messages, event chat, Event Review, and the RSVP popup. Tap a portrait to open its profile, or tap the event title to reach details.
- **Open capture view** shows only the app screen. **Open listing view** adds the editable headline and background. The listing design can say “Discover events near you” above the app UI.

## Edit photos and words

1. Open **Edit content & photos**. Pick an event, post, person or listing shot.
2. Edit its words or choose an image from your computer. Use the two percentages to move the crop focus left/right and up/down. For faces, start with a square that leaves room around the head. The editor makes a centered square when it imports a new portrait. A separate profile cover can use a taller crop.
3. Choose **Download content.js** and replace the folder’s existing `content.js` with it in `frontend/`. Rename browser downloads such as `content (1).js` to `content.js` before replacing the original. Open or reload **index.html** to review the result.
4. Open the listing shot in the editor to update its headline, description and photo sources. **Download shot notes** makes a Markdown copy of those fields.

You can also open `frontend/content.js` in any text editor. Change the `images` or `photo` paths to use another bundled photo, or copy an asset into `assets` and use its relative path. Use **Four faces on the feed card** in the editor to choose the featured guests. In the source, `guests`, `maybe`, `host` and `featuredGuests` control who appears. `people` stores names and photos shared across screens. `posts` holds each independent recap. `listing` holds the outer layout’s text and photo notes. `initial` controls the starting saves and RSVP answers. Use **Reset demo activity** after changing those defaults.

## Generate screenshots

The exporter writes iPhone and Android PNGs to `app-previews/`, with a `.txt` beside each PNG. Each text file records the description, route, source images and corresponding license references. Treat the supplied images as draft creative for review.

For an individual crop, use capture or listing view, set the browser’s responsive viewport, and use its device screenshot command. For a repeatable batch, use the optional exporter with a local installation of Node and Playwright. The previews and editor do not depend on Playwright.

```sh
node scripts/capture.mjs ios listing                 # 1320 × 2868
node scripts/capture.mjs android listing             # 1080 × 1920
node scripts/capture.mjs ios capture                 # app screen alone
node scripts/capture.mjs ios listing feed/pool       # just the selected shot
```

Install Playwright in a separate tools folder if you do not already have it, then use `npx playwright install chromium` there. Set `PLAYWRIGHT_MODULE` to that folder’s `node_modules/playwright` path when running the exporter. `CHROME_BIN` can point at a local Chrome executable. Set `FLOCKER_SHOT_DIR` to write exports to a different folder. Batch output starts from the scripted RSVP and save defaults so the same edit gives the same result.

## Review screenshots on desktop

Run `node scripts/review.mjs` after generating screenshots in listing mode, then open `app-previews/index.html`. Choose an image on the left to see a larger preview on the right. Use **Download PNG** for the original image and **Image notes** for its source record.

To share the gallery offline, zip `app-previews/index.html` and `app-previews/review-images.js` together and ask the recipient to unzip before opening it. The gallery contains the original PNGs and their notes. After regenerating listings, rerun the gallery builder to pick up any new screenshots.

## Store guidelines

The export sizes above are kit presets. Before each submission, check the official guidance for the device slots you need, accepted formats and dimensions, and what the screenshots may show.

### Apple App Store

- Device slots, required sizes, and accepted screenshot formats. [App Store Connect screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/)
- What screenshots and previews can show, including overlays, fictional account details, and rights to the materials. [App Review Guidelines §2.3, Accurate Metadata](https://developer.apple.com/app-store/review/guidelines/#accurate-metadata)
- Where and how to upload images and previews. [App Store Connect upload instructions](https://developer.apple.com/help/app-store-connect/manage-app-information/upload-app-previews-and-screenshots/)

### Google Play

- Screenshot dimensions and counts, recommended aspect ratios, feature graphic, and content guidance. [Google Play preview asset guidelines](https://support.google.com/googleplay/android-developer/answer/9866151)
- Accuracy and content rules for screenshots, promotional images, and listing copy. [Google Play metadata policy](https://support.google.com/googleplay/android-developer/answer/9898842)

## Image sources

The covers and post crops use four stock photos purchased for the Flocker video project. The handoff is for Flocker collaborators working under the applicable asset license terms. The portraits are face-centered crops from the supplied Pexels photos. The original portrait files are in the local photo library. [The source notes](frontend/assets/SOURCES.md) record the supplier and license source. Keep the source page, creator, access date and applicable license or identifiable-person permission with each replacement. Avoid implying that any stock model uses or endorses Flocker. [Pexels license](https://www.pexels.com/license/)

The web views use Flocker’s typography, colors and screen conventions from the mobile source. They model selected local interactions for screenshot production. Compare final selections with the app build you plan to submit.

## Local photo library

The local `photo-library` folder holds the selected portraits and their source notes, the original Pexels downloads, and original copies of the four event photographs used in the kit. The original project and purchase records are in `Documents/flocker/flocker_video` on the asset owner’s computer. The photo library, browser photos, and generated exports are Git-ignored.

Keep a source and permission record alongside each selected portrait in `photo-library/winners`. The stock photo purchase record is in `photo-library/flocker-video`. [The skip list](frontend/assets/rejected-portrait-ids.tsv) records provider IDs to skip in later searches.

The initial screenshot drafts and standalone handoff ZIP are in Downloads. Open this checkout’s `frontend/index.html` to work on the listing or use the export commands above to generate a new set.
