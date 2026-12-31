# Flocker App Store screenshot kit

## For Zoe

1. Ask your AI to open the Flocker listing editor in this repo. It can run [the startup command](#start-the-editor) and open the editor for you. Choose a platform next to **Edit listings** and a listing thumbnail on the far left.
2. Click a portrait in the preview to highlight its cast member under **Faces**. Pick a replacement or drag one onto the portrait. Use **Men** or **Women** to narrow the cast. Open **Scenes** to choose or drag a background into a photo slot on the left.
3. Use **Save** at the bottom left when you're ready to keep your edits. The editor reopens the saved draft. **Download PNG** renders the selected platform at full resolution. Both platforms use the same photos and choices.

The checkout includes the event and portrait photos and their source records. The first launch builds the thumbnails and review gallery from these files. Your draft and generated screenshots are local to the checkout.

## Working agreement

The app screen must match the actual iOS or Android app pixel for pixel. Use beautiful stock event and post backgrounds, real portraits, and editable demo copy inside the app. Use the surrounding artwork for marketing headlines. The [listing workflow skill](skills/flocker-listing-workflow/SKILL.md) sets the standard for staging, verification, and handoff. [AGENTS.md](AGENTS.md) routes contributors to the skill.

Engineers use the native simulators to maintain parity and the local Playwright renderer for repeatable PNGs. The review gallery opens directly from disk.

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

## Start the editor

On a Mac with Homebrew, run these two commands from the repo root. Run **make install** on the first setup and again after dependency updates. Use **make run** whenever you want to open the editor.

```sh
make install
make run
```

**make install** uses npm to install the pinned renderer and Chromium. It reuses Node 22 or newer when available and uses Homebrew to install Node 24 if needed. [Homebrew Node 24 formula](https://formulae.brew.sh/formula/node@24)

**make run** calls `npm start`, prepares the gallery, and opens [the local editor](http://127.0.0.1:4173/). Keep it running while editing. An AI with a browser tool can use `make run NO_OPEN=1` and open the address printed by the launcher.

The editor saves your work in `app-previews/editor-draft.json`. Changes you make in the editor carry forward while untouched fields follow the current repo defaults. The editor marks conflicts and lets you switch to **View repo defaults** and back to your draft without losing your edits. Older drafts stay intact and get a notice when they cover the current defaults. If the editor names a retired face or missing photo, pick a replacement in that listing before exporting. Keep this local file if you move the checkout.

Click a face to replace that cast member in the listing. An event’s feed and detail shots share the same cast. Use the file picker or drop a local photo onto a photo field to import it. Record the photo’s source and license in the listing’s notes.

## Generate screenshots

The exporter writes iPhone and Android PNGs to `app-previews/`, with each PNG’s `.txt` source record in its platform’s `listing/license/` folder. Each text file records the description, route, source images and corresponding license references.

Export a draft screenshot in the editor, or use the batch exporter to render the repository's `frontend/content.js` defaults.

```sh
node scripts/capture.mjs ios listing                 # 1320 × 2868
node scripts/capture.mjs android listing             # 1080 × 1920
node scripts/capture.mjs ios capture                 # app screen alone
node scripts/capture.mjs ios listing feed/pool       # just the selected shot
```

`make install` prepares the same renderer used for batch exports. For an existing setup, `PLAYWRIGHT_MODULE` can point at an installed Playwright package and `CHROME_BIN` can point at a local Chrome executable. Set `FLOCKER_SHOT_DIR` to write exports to a different folder. Batch output starts from the scripted RSVP and save defaults so the same edit gives the same result.

## Review screenshots on desktop

Open `app-previews/index.html` in your checkout. Choose a category and then a thumbnail on the left. The selected image fits the right pane. **All screenshots** is the default and shows the complete set for the current platform. Use **Download PNG** for the original image and **Image notes** for its source record.

The launcher builds a missing or outdated gallery. After a manual export, run `node scripts/review.mjs` to refresh it. The HTML and its companion `review-images.js` must stay together.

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

The local `photo-library` folder holds selected original portraits and event photos with their source notes. The original project and purchase records are in `Documents/flocker/flocker_video` on the asset owner’s computer. The repo tracks the photo library and browser photos. Git ignores generated gallery files and the local editor draft.

In the editor, open **Faces** to filter the demo portraits by Men or Women. Select a thumbnail to edit its fictional profile. The remaining portrait originals are grouped under `photo-library/portraits/men` and `photo-library/portraits/women`, with per-image license records in each folder’s `license/` subdirectory. Shared provider notes are in `photo-library/portraits`. The attached photos retain their original `cast-NN.jpg` identifiers. Click a face in the preview and choose **Edit profile** to update its fictional name or bio. [The photo source table](frontend/assets/SOURCES.md) pairs each preview crop with its source and permission status.

Follow the [listing workflow skill’s display rules](skills/flocker-listing-workflow/SKILL.md#start-with-the-actual-app) for the event rail and RSVP menus.

Use the appropriate original-portrait folder when adding or removing candidates. Import a chosen portrait through the editor and set its portrait group. Remove or replace any staged profile reference when a portrait leaves the listing. The stock photo purchase record is in `photo-library/flocker-video`. [The skip list](frontend/assets/rejected-portrait-ids.tsv) records provider IDs to skip in later searches.

Use the local editor to stage and download a single screenshot, or run the export commands above to build a set from the repo defaults.
