# 008: A 3D view of the forest growing

**Status:** done
**Size:** large (a new module: a scene builder, a viewer page, and a CLI command)

## Goal
VISION.md calls the sim "a planning sketch … not a promise of yields". This plan lets you *see* that sketch grow. `npm run view` writes one HTML page. You open it in a browser, drag a year slider (or press play), and watch the example site fill in from year 0 to year N in 3D. You can orbit around it, zoom, and click a plant to read its numbers. It's a learning tool to look at before you plant. It's cheap and honest, not lifelike.

## Out of scope
- **New sim math.** No terrain, seasonal sun path, leaf-off, crown shapes in the light model, or root competition. The view draws exactly what `simulate()` already returns.
- **Realistic trees.** No leaves, branches, textures, or models per species.
- **Animals** on the map, paddocks, and grazing.
- **Editing in the browser.** The page is read-only, and sites stay in `site.ts`.
- **An npm dependency.** three.js loads from a CDN in the generated page (decision 1). `package.json` gets one new script and nothing else.
- **Offline use, hosting or publishing the page, and phone layout polish.** Desktop browser first.
- **A browser test in `npm run verify`.** Playwright isn't a dependency. The browser check is a manual step during build (step 7).

## Type changes
None in `src/domain/`. One new pure module in `src/sim/`:

```ts
// src/sim/scene.ts: everything the viewer needs, as plain JSON-safe data.
export interface ScenePlant {
  /** Position in site.plantings. */
  index: number;
  plantId: string;
  label: string;          // e.g. "Pawpaw 'Sunflower'"
  commonName: string;
  layer: Layer;
  x: number;              // ft east
  y: number;              // ft south
  /** Light the plant needs to grow at full speed (growth.minLight). */
  minLight: number;
  isMale: boolean;
}

export interface SceneFrame {
  year: number;
  /** One entry per ScenePlant, same order. Lengths in ft, rounded to 0.1. */
  plants: {
    present: boolean;     // planted and alive
    alive: boolean;       // false after it dies (a stump is drawn)
    heightFt: number;
    spreadFt: number;
    light: number;        // 0–1, rounded to 0.01
    shaded: boolean;      // present and light < minLight, on the unrounded light (see Decisions)
    firstHarvestYear: number | null;
  }[];
  events: string[];
}

export interface Scene {
  siteName: string;
  widthFt: number;
  lengthFt: number;
  sunElevationDeg: number;
  plants: ScenePlant[];
  frames: SceneFrame[];
}

export function buildScene(site: Site, placements: readonly Placement[], snapshots: readonly YearSnapshot[]): Scene;
```

`src/sim/` may import only `domain/` and `sim/`, and `scene.ts` does.

## Steps
Run `npm run check` after each step.

1. **Scene builder** (`src/sim/scene.ts`, pure). Map `simulate()` output to `Scene`. Round the numbers so the page is small and stable. Test (`test/sim/scene.test.ts`) on the example site:
   - Each frame's heights, spreads and light match the snapshots, within rounding.
   - A plant with a `plantedYear` isn't `present` before that year.
   - A plant that dies is `alive: false` from its death year on. The test checks one known death.
   - The same input gives byte-identical `JSON.stringify` output (determinism).

2. **Viewer page template** (`src/adapters/view/html.ts`). `renderViewHtml(scene): string` returns one self-contained HTML file:
   - An **import map** pins `three@0.170.0` and its `OrbitControls` addon from `cdn.jsdelivr.net`, with exact versions and `integrity` (SRI) hashes. Browsers that support import map integrity (Chrome 127+, Safari 18+, Firefox 138+) refuse a tampered file. Older ones ignore the hash. The hashes are computed once during the build and written as constants with a comment saying how to recompute them.
   - The scene JSON is embedded in a `<script type="application/json">` block, with `<` escaped as `<` so a label can never close the script tag.
   - The viewer code (step 3) is inlined.
   - An **honesty banner**, always visible: "A sketch from a teaching model. Shapes are simple, sized from typical height and spread. Not a forecast. See learn/08-modeling.md."
   - No other external URLs: no fonts and no analytics.

   Test (`test/adapters/view.test.ts`):
   - The only `https://` URLs are the two pinned jsdelivr ones, and each has an integrity hash.
   - The embedded JSON parses back to the scene.
   - A label containing `</script>` doesn't break out.
   - The banner text is present.

3. **Viewer code** (`src/adapters/view/viewer.js`). Plain browser JavaScript (decision 2), read from disk by `html.ts` and inlined. It stays small, about 250 lines, with no build step.
   - **Ground:** a plane the size of the site with a 10 ft grid (100 ft on sites over 200 ft across, added later) and an "N" marker on the north edge. Axes follow the repo: x = east, y = south, which is three.js +z, so north is −z.
   - **Shapes by layer**, scaled each year from height and spread:
     - canopy and sub-canopy: a trunk cylinder with a dome crown on the upper part
     - shrub: an ellipsoid from the ground up
     - herbaceous, groundcover and root: a cylinder at the plant's height and spread (see Decisions)
     - vine: a thin column
   - **Color** per plant id, in legend order. A plant with `light < minLight` (shaded) fades toward grey, matching the sim's `shaded` count.
   - **Dead plants** become a small grey stump (decision 4), so you can see where something failed. Plants not yet planted are hidden.
   - **Sun:** one directional light from the south at `sunElevationDeg`, with shadows on, so shadows fall north as the sim assumes. It's a visual cue only. The sim's numbers don't come from three.js.
   - **Controls:**
     - a year slider and a year readout
     - play/pause at about 2 years a second
     - OrbitControls for rotate, zoom and pan
     - click a plant to show its label, year, height, spread, light %, first harvest year, and alive/dead status
     - a side list of this year's events
   - Meshes are built once, and each year only their scale, color and visibility change.

4. **CLI** (`src/adapters/cli/view.ts`, and `"view"` in `package.json`):
   - Usage: `npm run view -- [site.ts] [--years N] [--out path]`, defaulting to the example site, 30 years, and `out/<site-folder>-view.html`.
   - Runs the same placement and checks as `npm run sim`. An unknown id prints the error and exits 1, writing no file.
   - Prints the path written and "open it in a browser (needs internet for three.js)".
   - Add `out/` to `.gitignore`.

5. **CLI tests** (extend `test/adapters/cli.test.ts`):
   - `view` on the example writes a file to a temp `--out` path and exits 0.
   - `view` on the `unknown-id` fixture exits 1 and writes nothing.

6. **Docs:**
   - `learn/08-modeling.md` gets a new section, "Seeing it in 3D". It covers what the shapes mean, that grey means shaded and a stump means died, that the shadows are a visual cue only, and the limits: simple shapes, one sun angle, and flat ground.
   - `README.md` quick start and layout.
   - `CLAUDE.md` gets the command line.
   - `sites/README.md` gets one line.

7. **Browser check (manual, not committed).** Use the preinstalled Playwright from the scratchpad:
   - Open the generated page and confirm there are no console errors and three.js loaded with its integrity check.
   - Move the slider to years 0, 10 and 30, and screenshot each.
   - Click one plant and confirm the info panel.
   - Show the screenshots to the user.

## Done when
- [x] `npm run verify` passes, and the sim golden snapshot is unchanged (no sim math changed)
- [x] Tests added for: scene building (sizes, planting year, death, determinism), the HTML (pinned URLs with SRI, safe JSON, banner), and the CLI (writes a file, unknown id exits 1)
- [x] Docs updated: learn/08-modeling.md, README.md, CLAUDE.md, sites/README.md
- [x] Browser check done, with screenshots shared
- [x] `verify` agent: PASS

## Open questions (recommendations first)
1. **three.js source.** Recommended: CDN (jsdelivr), pinned to `0.170.0` with SRI hashes. The alternative, vendoring the files into the repo (about 1.3 MB), works offline but bloats the repo.
2. **Viewer language.** Recommended: plain JavaScript in `viewer.js`, because it's browser-only and there's no bundler. It isn't checked by `tsc`, and the browser check (step 7) covers it. The alternative is TypeScript with a build step, which needs a bundler and so a new dependency.
3. **Output location.** Recommended: `out/`, gitignored, because generated files don't belong in git. The alternative is writing next to the site (`sites/<name>/view.html`).
4. **Dead plants.** Recommended: a grey stump, so you see where things died. The alternative is that they vanish, and the events list says why.

## Decisions and changes
- 2026-12-03: The user approved the plan with all four recommendations: CDN three.js with SRI, a plain-JS viewer, output in `out/`, and stumps for dead plants.
- Build, from the browser check (step 7):
  - **Camera.** It now backs off to fit the tallest plant, because the 40 ft persimmons were cut off.
  - **Stumps.** They're bigger and lighter, because they were hard to see.
  - **Compass.** The "N" sprite hid behind the trees, so there's now an on-screen SVG compass that turns with the camera.
- Build: the page also sets a **Content Security Policy** (inline scripts by sha256 hash, plus jsDelivr). It has a fallback message if three.js can't load (offline or failed integrity). Both are best-practice additions within the plan's scope.
- Build: `DEFAULT_SUN_ELEVATION_DEG` is exported from `simulate.ts`, so the scene uses the same 60° default instead of repeating the number. The sim output is unchanged.
- Browser check results:
  - The page loads in Chromium 158 with no errors, and the integrity check passes.
  - A wrong sha384 under a valid policy is refused ("Failed to find a valid digest"), and the fallback message shows.
  - Clicking Persimmon 'Prok' at year 16 shows 38.5 ft, 100% light, and first harvest in year 5.
- After the verify agent (PASS with four minor points), fixed:
  - **Low layers.** They're drawn as a cylinder at the plant's true height and spread, not a fixed low disc. It's more honest: a sunchoke is 8 ft tall. The plan and learn/08 now say so.
  - **`SceneFramePlant.shaded`.** Grey now uses the sim's unrounded light, so it always matches the summary's `shaded` count. Before, the viewer compared the rounded light.
  - **WebGL failure.** If WebGL fails to start after three.js loads, the error box now shows instead of a blank page.
  - **Scene test catalog.** The scene test builds its catalog the way the CLI does (`usdaPlantsSource(tsCatalogSource)`).
