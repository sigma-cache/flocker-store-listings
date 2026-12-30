# Flocker App Store screenshot kit

## For Zoe

1. Open `app-previews/index.html` in your checkout. Pick a screenshot from the left and use **Download PNG** for the full-size image.
2. To change the wording or photos, open [frontend/index.html](frontend/index.html) in Chrome or Safari and choose **Edit content & photos**.
3. Send the updated `content.js` and any new photo source notes to Jason or the engineer generating the next PNGs and gallery.

**Current handoff status.** The GitHub repo is public and a fresh clone has no photos or gallery. The complete handoff requires the selected photo originals, browser crops, license records, and gallery in the clone. Confirm private repo access with Jason before adding paid stock originals. With the local files, put the event photos and portrait crops in `frontend/assets/events/` and `frontend/assets/people/`, then follow the gallery steps below.

## Working agreement

The app screen must match the actual iOS or Android app pixel for pixel. Use beautiful stock event and post backgrounds, real portraits, and editable demo copy inside the app. Use the surrounding artwork for marketing headlines. The [listing workflow skill](skills/flocker-listing-workflow/SKILL.md) sets the standard for staging, verification, and handoff. [AGENTS.md](AGENTS.md) routes contributors to the skill.

The kit already has the tools Zoe needs for routine edits. Use the offline browser editor and gallery for words, portraits and crops. Engineers use the native simulators for app comparisons and Node with Playwright for repeatable PNGs. When evaluating video, use a local still extractor such as FFmpeg or AVFoundation, then compare the frames in the listing canvas. None of those engineering tools is needed to browse the generated gallery.

## Project layout

- `frontend/` holds the offline preview, editor, editable content, and browser assets.
- `scripts/` holds the screenshot exporter and the desktop review gallery builder.
- `skills/` holds the repo-local operating guide.
- `photo-library/` holds the local selections and purchase records.
- `app-previews/` holds generated PNGs and their image notes.

## Choose a screen

- **Events** use a shared feed-card layout. Golden Hour Pool Party is live, Taco Tuesday is an invitation, Rooftop Soccer requests approval, and Campfire & Guitar has ended. Each card links to its event details and guest list. Scroll the feed or use the left-hand picker. Additional demo events marked `profileOnly` populate Events and Saved without adding feed shots.
- **Posts** use a shared layout with a different photo and caption for each gathering. These are moments from past gatherings. The campfire recap also links to its ended event. Posts have likes and comments. Events have RSVPs.
- **Other screenshots** include Profile with Events and Saved, Friends, Inbox with Activity and Messages, event chat, Event Review, and the RSVP popup. Tap a portrait to open its profile, or tap the event title to reach details.
- **Open capture view** shows only the app screen. **Open listing view** adds the editable headline and background. The listing design can say “Discover events near you” above the app UI.

## Edit photos and words

1. Open **Edit content & photos**. Pick an event, post, person or listing shot.
2. Edit its words or choose an image from your computer. Use the two percentages to move the crop focus left/right and up/down. For portraits, use a square crop with one clearly featured face. The editor makes a centered square when it imports a new portrait. A separate profile cover can use a taller crop.
3. Choose **Download content.js** and replace the folder’s existing `content.js` with it in `frontend/`. Rename browser downloads such as `content (1).js` to `content.js` before replacing the original. Open or reload **index.html** to review the result.
4. Open the listing shot in the editor to update its headline, description and photo sources. **Download shot notes** makes a Markdown copy of those fields.

You can also open `frontend/content.js` in any text editor. Change the `images` or `photo` paths to use another bundled photo, or copy an asset into `assets` and use its relative path. Use **Four faces on the feed card** in the editor to choose the featured guests. In the source, `guests`, `maybe`, `host` and `featuredGuests` control who appears. `people` stores names and photos shared across screens. `posts` holds each independent recap. `listing` holds the outer layout’s text and photo notes. `initial` controls the starting saves and RSVP answers. Use **Reset demo activity** after changing those defaults.

## Generate screenshots

The exporter writes iPhone and Android PNGs to `app-previews/`, with a `.txt` beside each PNG. Each text file records the description, route, source images and corresponding license references.

For an individual crop, use capture or listing view, set the browser’s responsive viewport, and use its device screenshot command. For a repeatable batch, use the optional exporter with a local installation of Node and Playwright. The previews and editor do not depend on Playwright.

```sh
node scripts/capture.mjs ios listing                 # 1320 × 2868
node scripts/capture.mjs android listing             # 1080 × 1920
node scripts/capture.mjs ios capture                 # app screen alone
node scripts/capture.mjs ios listing feed/pool       # just the selected shot
```

Install Playwright in a separate tools folder if you do not already have it, then use `npx playwright install chromium` there. Set `PLAYWRIGHT_MODULE` to that folder’s `node_modules/playwright` path when running the exporter. `CHROME_BIN` can point at a local Chrome executable. Set `FLOCKER_SHOT_DIR` to write exports to a different folder. Batch output starts from the scripted RSVP and save defaults so the same edit gives the same result.

## Review screenshots on desktop

Open `app-previews/index.html` in your checkout. Choose a category and then a thumbnail on the left. The selected image fits the right pane. **All screenshots** is the default and shows the complete set for the current platform. Use **Download PNG** for the original image and **Image notes** for its source record.

If the gallery is missing or the screenshots have changed, generate them in listing mode and run `node scripts/review.mjs`. The HTML and its companion `review-images.js` must stay together.

## Refresh the screens from the native app

Engineers maintain the preview against the Flocker app checkout. Record the native commit and the devices you measure. Use a demo account on both simulators, select **Settings → Appearance → Dark**, and stage the same screen and interaction state on each device.

```sh
app="$HOME/Code/flocker-app"
git -C "$app" rev-parse HEAD
cd "$app"
npm run dev -- --dev-client --localhost --port 8081
```

Open the installed Flocker development build on iPhone and Android and connect it to Metro. Follow the native repo’s README to build and install the client when needed. Use `adb reverse tcp:8081 tcp:8081` if the Android emulator connects through localhost. Check each simulator is showing the current bundle before taking references.

```sh
mkdir -p /tmp/flight/listing-reference
xcrun simctl status_bar booted override --time '9:41'
xcrun simctl io booted screenshot /tmp/flight/listing-reference/ios-feed.png
adb exec-out screencap -p > /tmp/flight/listing-reference/android-feed.png
adb shell wm size
adb shell wm density
```

Capture each route in the table below, including the selected tab or open menu. Save the screenshots outside this repo. Open the screenshot kit in capture view at the matching logical device width and height to compare. For the listing PNG, the app surface scales as a single unit inside the marketing artwork.

| Preview | Native source under `src/` |
| --- | --- |
| Event feed and post | `features/feed/screens/FeedScreen.tsx`, `features/feed/components/FeedCard.tsx`, `RailButton.tsx`, `RsvpControl.tsx` |
| Event details and RSVP options | `features/feed/screens/EventDetailsScreen.tsx`, `features/events/components/EventSummary.tsx`, `EventMeta.tsx`, `EventActionRow.tsx`, `features/events/lib/rsvpMenu.ts` |
| Profile with Events and Saved | `features/profile/screens/ProfileScreen.tsx`, `features/profile/components/ProfileHeader.tsx`, `features/profile/lib/contentTabs.tsx` |
| Friends | `features/flock/screens/FriendScreen.tsx`, `features/shared/components/PeopleListScreen.tsx` |
| Inbox, Activity, and chat | `features/inbox/screens/InboxScreen.tsx`, `features/chat/screens/ChatScreen.tsx`, `features/chat/components/MessageBubble.tsx` |
| Event Review | `features/events/screens/EventReviewScreen.tsx` |

1. Copy glyph shapes, view boxes, strokes, fills, and selected states from `src/components/ui/icons.tsx`. Check the rail’s visible icon sizes in `RailButton.tsx` and the bottom tabs in `src/app/(tabs)/_layout.tsx`.
2. Copy type, spacing, glass and scrims from the relevant native component, the app’s `ai/skills/style-guide.md`, and `src/theme/`. Compare host placement, each rail control and count, event facts and Details, bottom tabs, safe-area spacing, and the chosen RSVP surface. The feed uses an anchored RSVP popup. Event Details uses a bottom sheet.
3. Keep the staged names, descriptions and licensed images in `frontend/content.js`. Measure the safe areas from the reference devices. Reserve the top inset and omit the phone status glyphs for the listing, as agreed.
4. Rebuild both sets and the desktop gallery. Verify the seven requested page types plus the feed, all four event and post variants, and the full-width preview at short and tall desktop window sizes. Have a second reviewer compare both platforms against the native captures before marking the set ready. Record differences Jason has approved and flag open parity gaps.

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

The covers and post crops use stock photos and stills from clips purchased for the Flocker video project. The handoff is for Flocker collaborators working under the applicable asset license terms. The portraits are face-centered crops from selected photos in the local library. The original portrait files are in the local photo library. [The source notes](frontend/assets/SOURCES.md) record the supplier and license source. Keep the source page, creator, access date and applicable license or identifiable-person permission with each replacement. Avoid implying that any stock model uses or endorses Flocker. [Pexels license](https://www.pexels.com/license/)

Compare each final app screen with the corresponding state in the native build you plan to submit. Check the source and a simulator capture on each platform before signing off on a changed screen.

## Local photo library

The local `photo-library` folder holds selected original portraits and event photos with their source notes. The original project and purchase records are in `Documents/flocker/flocker_video` on the asset owner’s computer. The current public checkout Git-ignores the photo library, browser photos, and generated gallery.

In the editor, open **Browse portraits** to filter the demo portraits by Men, Women, or Unsorted. Select a thumbnail to edit its fictional profile. The remaining portrait originals are grouped under `photo-library/portraits/men` and `photo-library/portraits/women`, with available per-image notes alongside them. Shared provider notes are in `photo-library/portraits`. The attached photos retain their original `cast-NN.jpg` identifiers. Fictional names and bios are editable under People in the content editor. [The photo source table](frontend/assets/SOURCES.md) pairs each preview crop with its source and permission status.

Follow the [listing workflow skill’s display rules](skills/flocker-listing-workflow/SKILL.md#start-with-the-actual-app) for the event rail and RSVP menus.

Use the appropriate original-portrait folder when adding or removing candidates. Import a chosen portrait through the editor and set its portrait group. Remove or replace any staged profile reference when a portrait leaves the listing. The stock photo purchase record is in `photo-library/flocker-video`. [The skip list](frontend/assets/rejected-portrait-ids.tsv) records provider IDs to skip in later searches.

Open `frontend/index.html` to edit the listing and use the export commands above to generate a new set.
