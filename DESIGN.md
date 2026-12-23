# Oak & Linen · Revision E

[3D viewer](https://superhacka.github.io/japandi-820/#viewer) · [Floor plan](https://superhacka.github.io/japandi-820/#plan) · [Files](https://superhacka.github.io/japandi-820/#files)

[F1 · Matt dark walnut](Walnut.png) runs through the entrance, dining and living rooms, passage, bedrooms and study. The cabinetry stays pale oak. The kitchen and yard use [T3 confetti terrazzo](Terrazzo.png). Both bathrooms retain T2. Check the colour against a physical sample under daylight and evening lighting.

The left dining bench and two end chairs leave 1,300 mm between the table and the coffee bar. The cane screen sits 500 mm past the end of the entrance wall. In the viewer choose Entrance to fold it or see the coffee station. Select Kitchen to look inside the joinery.

[Design PDF](Oak-Linen-Design.pdf) · [CAD](Oak-Linen-Layout.dxf) · [Layered SVG](Oak-Linen-Plan.svg) · [Elevation](Oak-Linen-Elevation.svg)

Use the floor plan for layout. The front elevation looks towards the kitchen from the aisle, so the window appears on the right. The 8,500 mm width and 9,900 mm depth refer to different wall lines. Confirm all dimensions, the service corner in Bath 1, wet-area tile performance and appliance clearances on site. Ceiling height is 2,800 mm. The generated concept images illustrate the proposed finishes. The model uses procedural material approximations, illustrative lighting and removable walls for visibility.

## Revision E
[Passage at dusk](https://superhacka.github.io/japandi-820/?room=passage&light=dusk#viewer) shows the face-mounted dark walnut surround, 600 × 3000 mm runner and three low lights. The 980 mm opening, 2050 mm spring line and 2540 mm crown are provisional. See sheet 05. Use Passage accents to toggle the light along the arch and floor washes. The arch appears in the full apartment with walls raised. The cutaway and runner views remove elements for visibility.

## Bedrooms
The second queen uses a custom 1520 × 2000 mm outer platform, head at the entry wall. The study replaces the guest desk. Check the 95 mm door-side margin. Bedroom 1 has an integrated dressing table and a shallow sliding wardrobe. Confirm maintenance access and building consent before considering the AC ledge planting.

Daylight, Dusk and Evening blend the baked lighting with a set of local warm emitters in viewer.mjs. The dimmer controls their strength independently. Colours illustrate mood and do not predict measured lux or colour temperature. The GLBs contain geometry and materials. Lighting controls run in the browser.

## Use and edit

Open index.html in a modern browser. GitHub Pages serves these static files from the root of main. The ten GLBs use metres. The DXF uses millimetres. Model coordinates in the source are in millimetres with X towards the right and Z down the plan. Each room study retains the apartment origin. The complete model shows furniture in context. Close-ups omit some walls and adjacent objects.

Use Node.js 22.15 or newer and run `npm ci`. Rebuild app.js with `bash compile.sh` after editing the interface, room notes, elevation or camera positions. To change geometry edit dims.json and model.mjs. Edit surfaces.mjs for textures and angles.mjs for camera settings. Update the SVG, PDF, DXF and written dimensions separately.

For geometry changes rebuild lighting, models, room thumbnails and bundle. Linux needs a C++17 compiler, Embree 4, OpenMP and ImageMagick.

~~~sh
g++ -O3 -std=c++17 -fopenmp daylight.cpp -lembree4 -o daylight
node bake.mjs 192
node swatch.mjs
node export.mjs
node stills.mjs
bash compile.sh
~~~

Third-party credits are in Three-LICENSE.txt, dm-sans-license.txt and lora-license.txt.
