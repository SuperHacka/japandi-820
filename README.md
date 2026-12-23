# Oak & Linen · Japandi 820

Interactive renovation study for an 820 sq ft, three-bedroom apartment in Kuala Lumpur. Revision G includes an editable floor plan, 11 procedural 3D views and 13 fixed eye-level viewpoints.

[Open the viewer](https://superhacka.github.io/japandi-820/#viewer) · [Measured plan](https://superhacka.github.io/japandi-820/?dims=1#plan) · [Project files](https://superhacka.github.io/japandi-820/#files) · [Design notes](DESIGN.md)

## Run locally

The repository includes the compiled viewer and its assets. Serve the repository root with any static HTTP server. Python 3 is one option.

```sh
git clone https://github.com/SuperHacka/japandi-820.git
cd japandi-820
python3 -m http.server 8080 --bind 127.0.0.1
```

Open [localhost:8080](http://localhost:8080/#viewer). No API server, database or credentials are required.

## Architecture

[Three.js](https://threejs.org/docs/) 0.172.0 builds the apartment in the browser. The downloadable GLBs are exports. Editing a GLB alone will leave the live scene unchanged.

| Source | Responsibility |
| --- | --- |
| [index.html](index.html), [style.css](style.css), [app.mjs](app.mjs) | Page sections, room selection, controls, downloads and URL state |
| [dims.json](dims.json), [model.mjs](model.mjs) | Wall outlines, door openings, furniture envelopes and procedural geometry. Some dimensions are inline in the model. |
| [surfaces.mjs](surfaces.mjs) | Procedural textures, material mapping and UV projection |
| [viewer.mjs](viewer.mjs) | WebGL 2 rendering, CPU raster fallback, cutaways, camera controls and lighting |
| [angles.mjs](angles.mjs), [eyes.mjs](eyes.mjs) | Orthographic room framing, passage perspectives and fixed 1.6 m eye positions |
| [measure.mjs](measure.mjs), [review.mjs](review.mjs) | Projected dimensions and SVG overlays on the plan and 3D canvas |
| [checks.mjs](checks.mjs), [power.mjs](power.mjs), [cooling.mjs](cooling.mjs) | Door sweeps, clearance scenarios, electrical points and proposed cooling routes |
| [sun.mjs](sun.mjs), [budget.mjs](budget.mjs), [content.json](content.json) | Solar position, cost allowances and room notes |

**Coordinates.** Geometry inputs and DXF dimensions use millimetres. In the model, +X runs right across the plan, +Z runs down the plan and +Y points up. The scene root scales by 0.001 for metres. Room views retain the apartment origin and may hide walls or furniture for visibility.

**Lighting.** The offline bake stores compressed per-vertex daylight values in `illumination.json`. The viewer blends these with local warm light contributions and passage accents. Geometry edits can invalidate the vertex ordering even when the vertex count stays the same. Rebake after changing meshes.

## Build and update

Use Node.js 22.15 or newer and npm. Run commands from the repository root. For UI, overlay, camera or room-copy changes, install the locked dependencies and rebuild the bundle.

```sh
npm ci
bash compile.sh
```

[esbuild](https://esbuild.github.io/) 0.25.0 bundles `app.mjs` into the minified ES2022 file `app.js`. Commit the rebuilt bundle with its source. Plain HTML and CSS edits need no bundling.

### Regenerate geometry and assets

The full Linux build also needs a C++17 compiler, OpenMP, [Embree 4](https://github.com/RenderKit/embree) headers and library, and ImageMagick with the `convert` command and WebP support. Run after `npm ci`.

```sh
g++ -O3 -std=c++17 -fopenmp daylight.cpp -lembree4 -o daylight
node bake.mjs 192
node swatch.mjs
node export.mjs
node stills.mjs
bash compile.sh
```

These commands overwrite the baked lighting, material swatches, GLBs, room thumbnails and browser bundle. Keep the native `daylight` executable and `node_modules` local.

**Keep drawings in sync.** Moving a cabinet can affect the model, dimension anchors, door checks, service positions and camera targets. Review those together. The build does not regenerate the [DXF](Oak-Linen-Layout.dxf), [layered SVG](Oak-Linen-Plan.svg), [design PDF](Oak-Linen-Design.pdf), clean and measured plan SVGs, [clearance CSV](Clearances.csv) or [budget CSV](Budget.csv). Update affected files separately.

## Deep links and manual checks

Place query parameters before the section hash. For example, `?room=bedroom&eye=1#viewer` opens Bedroom 1 at eye level.

| Parameter | Values |
| --- | --- |
| `room` | `home`, `living`, `passage`, `kitchen`, `entry`, `bedroom`, `guest`, `study`, `garden`, `bath1`, `bath2` |
| `layer` | `clear`, `power`, `ac`, `sun`, `cost` |
| `dims=1`, `kiblat=1`, `eye=1` | Enable dimensions, the kiblat arrow or eye-level viewing |
| `light` | `dusk` or `evening`. Daylight is the default. |

Before publishing, check desktop and narrow layouts.

1. Open [Bedroom 1](https://superhacka.github.io/japandi-820/?room=bedroom&eye=1#viewer). Exit eye level, orbit, zoom and reset. Check the platform against the nook.
2. Open the study drawer and folding desk separately. Toggle dimensions and confirm the labels track the camera.
3. On the [clearance plan](https://superhacka.github.io/japandi-820/?layer=clear#plan), select and deselect a warning. Check electrical filters and the AC routes.
4. Move the [sun slider](https://superhacka.github.io/japandi-820/?layer=sun&kiblat=1#plan). Check that the sun moves while the kiblat bearing stays fixed relative to the plan.
5. Compare cost subtotals with the CSV and open the PDF, DXF and GLB downloads.

## Deployment

[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) publishes the root of `main`. Keep asset paths relative to the project directory. Refresh version query strings in `index.html` and `app.mjs` when replacing cached assets, then rebuild. Check [Actions](https://github.com/SuperHacka/japandi-820/actions) and verify the live page after deployment.

## Assumptions and limits

- **Dimensions** — P identifies the printed 8,500 mm and 9,900 mm reference spans. H identifies the supplied 2,800 mm ceiling. D identifies daybed specifications. Dashed ≈ values are traced or proposed.
- **Clearances** — The 600 mm threshold is a design preference. The seven door checks use idealised 90° sweeps and fixed furniture envelopes. Check hardware, simultaneous openings and site tolerances separately.
- **Services** — Electrical and cooling overlays are provisional. Confirm loads, wet zones, drainage, pipe routes, actual air throw and condenser access with qualified installers.
- **Orientation** — The assumed front faces 315° true and kiblat is 292.5° true. The [NOAA solar equations](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) estimate sun direction for Segambut. The viewer does not model surrounding buildings or time-dependent cast shadows.
- **Costs** — RM amounts are planning allowances. See the Cost panel for exclusions and obtain site-specific quotations.

## Third-party notices

[Three.js](Three-LICENSE.txt) · [DM Sans](dm-sans-license.txt) · [Lora](lora-license.txt)
