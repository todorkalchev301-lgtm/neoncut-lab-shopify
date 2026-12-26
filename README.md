# neoncut-lab-shopify

Source of the NEONCUT LAB demonstration websites on www.neoncutlab.com (Shopify, EN and BG), with the theme sections and tools around them. State: v5.6.3, 25 December 2026.

All eleven businesses shown in the demos are fictional. Orders and bookings are simulated.

| Folder | What it holds |
|---|---|
| `src/` | one folder per demo (`page.html`, css, js), shared `core/`, VERTEX in `vertex6/` |
| `assets/` | pictures, fonts, screenshots used on the site |
| `tools/` | builders and Playwright tests; `tools/shop/` checks the live shop |
| `renders/` | Blender scenes and scripts for the studio's own pictures |
| `v54/`, `v55/`, `v56/` | theme sections and upload scripts of each release |
| `theme-orig/`, `theme-live/`, `rollback/` | earlier copies for comparison and recovery |
| `blueprint/` | the sample website plan and its editor |

## Build

    python3 tools/build.py            # all demos, or: tools/build.py torq,aurel
    python3 tools/build_vertex.py

Output goes to `dist/` (not stored here): `dist/local` opens in a browser, `dist/theme` holds the Shopify files.

## Test

    export NODE_PATH=$(npm root -g)   # needs Playwright
    node tools/test.js flows torq,aurel
    node tools/test.js sweep torq,aurel
    node tools/deep56.js

Some scripts use the fixed path `/home/user/neoncut-lab-shopify`. The scripts in `renders/` expect Blender and a scratch folder; adjust their paths first.

Picture sources and licences: `ASSET_LICENCES.md`. Design rules: `DESIGN.md`.
