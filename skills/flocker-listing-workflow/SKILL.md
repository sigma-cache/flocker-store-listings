---
name: flocker-listing-workflow
description: Make Flocker’s App Store and Google Play screenshots with pixel-perfect native UI, selected stock photos, and editable demo copy. Use when opening the editor for a designer, staging or exporting screenshots, or refreshing native screens and the gallery.
---

# Flocker listing workflow

Make beautiful, idealized App Store and Google Play screenshots. Reproduce the actual Flocker app pixel for pixel on iOS and Android. Inside the app screen, change the backgrounds, faces, and demo wording. Match the native typography, sizes, weights, colors, spacing, icons, and layout. Put marketing headlines such as “Discover events near you” outside the app screen.

## Open the tool for a designer

Follow the [README setup](../../README.md#start-the-editor) from the clone. Run `make install` on first setup and `make run` to open the editor. Keep it running and verify that the center preview, listing thumbnails, and cast photos load. Guide the designer through the browser editor for scene, face, and copy changes. Keep her draft local. Use the native workflow below when maintaining the screen rendering.

## Start with the actual app

- Open the matching screen and state in both simulators. Use the native source for glyphs, dimensions, fonts, and layout. Use captures from the app build you plan to submit to check the result. Match device size, theme, tab, scroll position, and open menu. Compare the whole app screen at matching dimensions and inspect the final PNG. Scale the whole app screen as one unit inside the listing artwork.
- On feed cards, check the host portrait above the right rail, the size and placement of every glyph and count, and the bottom tabs. The feed has a filter at the top and Search in the bottom bar. Event cards keep Details visible and show time, place, and Going and Maybe counts when present.
- Keep the native RSVP choices in the feed popup and Event Details bottom sheet, including the question mark for Maybe.
- Compare Profile Events and Saved after layout settles. The compact portrait should stay the same size when switching tabs. Reproduce a suspected app bug in the native app before opening a separate native PR.
- Record the native commit, devices, and screens checked. Verify each changed screen on both platforms before claiming pixel parity.

Jason approved three display differences for the listing. Use a blue wing for Going and a white wing for the other feed card states. Keep right-rail icons solid white or color, including on ended events. Omit the phone clock, battery, and status glyphs and preserve the safe-area spacing. Flag other differences as parity gaps.

## Stage the people and the event

- Use sharp stock photos of real young adults, with a Gen Z cast and enough strong portraits of men to vary the guest rows. Stage the pool party, Taco Tuesday, campfire, and rooftop soccer as four feed events and four separate posts. Show the gathering in the event cover and a specific moment from it in the post. Check the crop under the actual UI at output size. Keep the people who carry the scene in frame and make the action easy to see. Preserve approved compositions and pick a sharper source frame if needed.
- Stage a consistent story across screens. Keep names, portraits, event dates, RSVP states, and guest counts in sync. Make the caption describe what the photo shows. Cast each four-person guest row with a mix of men and women and varied skin tones. Use Jason’s selections and casting notes. Square portraits should have one clear primary face. A second person is fine when the primary face still reads at card size. Keep accepted originals in the men and women folders. Check the [rejected source IDs](../../frontend/assets/rejected-portrait-ids.tsv) and [removed-photo records](../../frontend/assets/SOURCES.md) before reusing portraits.
- Keep each selected photo’s creator, source URL or stock ID, access date, and license evidence with the [source records](../../frontend/assets/SOURCES.md). Record the exact clip and timecode for a video still. Keep the description and source list with each screenshot.

## Hand it to Zoe

- The handoff is a repo clone with the photos, source records, and working preview gallery. Check it from a fresh clone. Zoe can open the gallery and edit copy, people, and crops in the browser. The local editor saves her draft and renders individual PNGs. Jason or an engineer maintains native parity and rebuilds the shared gallery. Follow the [README](../../README.md) for commands and the current asset handoff status.
- The desktop gallery opens in black with **All screenshots** selected. Categories filter the thumbnails on the left. Selecting a thumbnail fits the whole image in the right pane, even on a short desktop window. Test this in a browser and check that **Download PNG** returns the full image.
- Regenerate affected iOS and Android PNGs, image notes, and the gallery. When shared UI changes, check the four event cards, four posts, Profile with Events and Saved, Friends, Review, Inbox and Chat, RSVP options, and Event Details. Have Claude review the comparisons in the visible Herdr window. Report any disagreements and which states still lack native proof.
