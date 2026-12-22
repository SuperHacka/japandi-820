# Oak & Linen

[Explore the apartment](https://superhacka.github.io/japandi-820/) · [Storage plan](https://superhacka.github.io/japandi-820/#plan) · [Drawings and models](https://superhacka.github.io/japandi-820/#files)

The proposal keeps a single straight kitchen, a lift-up dining bench and shallow entry storage to protect circulation. Bedroom 3 is set up as a study that can convert back to a bedroom. The 2,800 mm ceiling leaves 500 mm above the proposed 2,300 mm cabinets.

## Interior design files

Start with [the four-page booklet](Oak-Linen-Design.pdf). The [CAD plan](Oak-Linen-Layout.dxf) uses millimetres at 1:1. The [plan](Oak-Linen-Plan.svg) and [kitchen elevation](Oak-Linen-Elevation.svg) are editable vectors. Import the [apartment](Oak-Linen-Apartment.glb) or [kitchen](Oak-Linen-Kitchen.glb) into a 3D editor in metres.

The 8,500 mm span and 9,900 mm depth refer to different wall lines on the supplied plan. Room dimensions and clearances are estimates. The renders illustrate finishes. Confirm the walls, door swings, services, appliance requirements and levels on site before fabrication.

## Website

GitHub Pages serves the root of main. Open index.html locally to use the site offline. No build is needed to view the checked-in files.

To edit the model or storage notes, change dims.json, content.json and the corresponding modules. Use Node.js 22 or later in this directory.

```sh
npm ci
bash compile.sh
node export.mjs
```

Commit the updated app.js and both GLB files alongside the source changes. Check dimensions in app.mjs and index.html too. The SVG, DXF and PDF drawings are maintained separately. Rebuild after changing the elevation SVG because the viewer bundles it in app.js.

Third-party credits are in Three-LICENSE.txt, dm-sans-license.txt and lora-license.txt.
