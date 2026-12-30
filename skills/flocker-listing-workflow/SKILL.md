---
name: flocker-listing-workflow
description: Maintain Flocker's local App Store and Google Play screenshot kit, from staging events and portraits to matching the native app, exporting images, and handing the gallery to a designer. Use for listing artwork, screenshot parity, and the offline editor or review gallery.
---

# Flocker listing workflow

The listing gives someone a quick, honest look at finding events and people on Flocker. Keep the product screen recognizable, make the scene worth looking at, and make the result reproducible for the next person. The [README](../../README.md) holds the editor, simulator, export, and handoff steps.

## Agree on what should change

Identify the screenshot or interaction, the outcome the user wants, the reference they trust, and what they have already approved. State how you will tell the change worked. Use the current preview and the latest review notes as the starting point. Preserve shots outside the requested edit and record any newly approved choice with its review. A crop request, a browser layout complaint, and a native app bug can look similar in a PNG but call for different fixes. Confirm the intended scope when the distinction would change the product or invalidate approved artwork.

## Use the running app as the reference

Use the native checkout to implement interface behavior and appearance. Use the build intended for submission to confirm it. Check the same state on iOS and Android with the same theme and a settled scroll position. Read the native component for the exact icons, typography, spacing, safe areas, and navigation. A website mock, old screenshot, or simulator placeholder can explain where to look. Label it as such when sharing comparisons.

Keep the marketing headline and background outside the app surface. Scale that surface as a unit so the host portrait, action rail, guest faces, Details link and bottom tabs retain their relative positions on both listing canvases. Compare the full screen, including the footer, at export size.

An event card shows time, place, Going and Maybe counts where present, and Details. The feed opens an anchored RSVP popup. Event Details opens a bottom sheet. Both menus retain their actual choices, including the question mark for Maybe.

Preserve the approved listing exceptions to native. The feed's RSVP rail shows a blue wing for Going and a white wing for every other state. Ended events keep solid rail icons. The dark listing preview reserves the device insets while omitting OS status glyphs.

Find the layer responsible before changing a screen. Compare direct entry with navigation between screens after the layout settles. For example, a compact Profile portrait changed size between Events and Saved because the listing measured before the tab bar and fonts had settled. The native tabs matched on both simulators, so the fix belonged in the browser kit. A native PR needs a reproducible native issue and the requested scope.

## Stage scenes people can understand quickly

Use the same fictional profile ID, name and portrait wherever that person appears. Keep event covers focused on what is happening and recaps focused on what people did together. Select different frames when the same gathering appears in both. Review crops in the portrait-shaped listing with the actual text and rail over the image. Favor readable faces, clear action and useful light. Keep an approved composition when a higher-resolution original addresses softness. A closer crop can enlarge blur already in the source.

Use the local portrait groups to cast varied guest rows. Look for a mix of skin tones, gender presentation, expressions and styles, with one clear primary face per small card. Include secondary people when they work as part of the composition. Treat the Men and Women filters as editable labels for fictional casting. Before casting or sourcing, check the [rejected IDs](../../frontend/assets/rejected-portrait-ids.tsv) and the removed-photo entries in [SOURCES.md](../../frontend/assets/SOURCES.md). Keep removed portraits out of the kit even if a copy still exists. Add removals to the appropriate record so later searches respect the decision.

Use the [image records](../../frontend/assets/SOURCES.md) to track who supplied the image, the source URL or stock ID, the license, and the status of any permission for identifiable people. For video, record the clip and timecode for the exact still. A downloadable file and a purchase record establish different things from permission for a specific public use. Record unresolved permissions before calling artwork ready for submission. Keep original files and purchase records in the local library. Share approved asset bundles and editor exports that contain embedded photos through the private handoff.

## Make it easy to review and repeat

Keep the editable content in one place and use the offline editor for words, portraits and crops. A designer can review the outputs without the mobile source checkout. **All screenshots** starts the gallery. Categories narrow the thumbnail list, the selected image fits the right pane, and **Download PNG** returns the original. Events and Saved on the same compact profile should show the same portrait dimensions.

Rebuild affected PNGs and image notes for both stores, then rebuild the gallery. Link to the regenerated gallery in the handoff. Check the selected preview, category and platform switching, original download, and fit on a short desktop window. When work changes shared rendering, check the four event and four post variants plus Profile, Friends, Event Review, Inbox and Chat, Event Details, and RSVP options. Report which native states you verified and which are still open.

Get a second review before marking a native parity refresh ready. Use the visible Claude helper in Herdr when requested. Give the reviewer the specific claim and the comparison images. Explain any feedback you chose to leave out. The evidence is the running screen, the measured result, and the rebuilt gallery.
