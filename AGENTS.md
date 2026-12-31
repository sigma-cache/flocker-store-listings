# Flocker store listings

Read the [listing workflow skill](skills/flocker-listing-workflow/SKILL.md) for editor, screenshot, and app-parity work. Use the [README](README.md) for commands.

When Zoe asks to open or run the tool, start at the repo root:

1. On a fresh Mac checkout, run `make install` first. Run `make run` and keep the session running. It prepares the gallery and opens the editor. With a browser tool, use `make run NO_OPEN=1` and open the printed address.
2. Verify that [the editor](http://127.0.0.1:4173/) shows photo thumbnails, that the center preview loads, and that the cast library shows faces. If the launcher reports a missing asset, identify the file from its output.
3. Help Zoe choose a listing, change a face or scene, save her draft, and download a PNG. Use the editor for those choices and preserve her local draft. Native app comparisons are part of maintaining the kit.

- Edit the listing kit here. Use the native Flocker app to check a reported layout or behavior issue before proposing a native change.
- Preserve the source records in [SOURCES.md](frontend/assets/SOURCES.md) and the portrait decisions in the [rejected ID list](frontend/assets/rejected-portrait-ids.tsv). The photos are in the checkout. The launcher builds the local gallery and keeps drafts and generated files under `app-previews/`.
- Follow the user's requested Git workflow for this repo. For a PR, use a branch, describe the checks in the PR body, and give the user the link.
