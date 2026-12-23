# Oak & Linen

[Interactive viewer](https://superhacka.github.io/japandi-820/#viewer) · [Storage plan](https://superhacka.github.io/japandi-820/#plan) · [Drawings and models](https://superhacka.github.io/japandi-820/#files)

The proposal keeps a single straight kitchen, a lift-up dining bench and shallow entry storage to protect circulation. Bedroom 3 is set up as a study that can convert back to a bedroom. The 2,800 mm ceiling leaves 500 mm above the proposed 2,300 mm cabinets.

## Interior design files

Start with [the four-page booklet](Oak-Linen-Design.pdf). The [CAD plan](Oak-Linen-Layout.dxf) uses millimetres at 1:1. The [plan](Oak-Linen-Plan.svg) and [kitchen elevation](Oak-Linen-Elevation.svg) are editable vectors. Import the [apartment](Oak-Linen-Apartment.glb), [living and dining room](Oak-Linen-Living.glb) or [kitchen](Oak-Linen-Kitchen.glb) into a 3D editor in metres.

The 8,500 mm span and 9,900 mm depth refer to different wall lines on the supplied plan. Room dimensions and clearances are estimates. The renders illustrate finishes. Confirm the walls, door swings, services, appliance requirements and levels on site before fabrication.

## Website

GitHub Pages serves the root of main. Open index.html locally to use the site offline. No build is needed to view the checked-in files.

The kitchen and living room can be viewed separately. The cutaway hides objects between the camera and the selected detail, such as the television or paper lantern. The GLBs include the furniture and procedural textures. Lighting for the web viewer is baked separately so the editable models can be relit freely. Lighting and outdoor views are illustrative.

Use Node.js 22.15 or later. Install dependencies with npm ci. For changes to the interface or notes, run bash compile.sh. To change geometry or materials edit dims.json, model.mjs and surfaces.mjs. Run node export.mjs to rebuild the three models. Recompute the lighting after moving, adding or removing geometry.

### Rebuilding the vertex lighting

Use a C++17 compiler with OpenMP and Embree 4. From the root directory on Linux run

```sh
g++ -O3 -std=c++17 -fopenmp daylight.cpp -lembree4 -o daylight
node bake.mjs 192
bash compile.sh
```

Commit illumination.json, app.js and the GLBs alongside source edits. Check dimensions in app.mjs and index.html too. The SVG, DXF and PDF are maintained separately. Rebuild after changing the elevation SVG because the viewer bundles it in app.js.

Third-party credits are in Three-LICENSE.txt, dm-sans-license.txt and lora-license.txt.
