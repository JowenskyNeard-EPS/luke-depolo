# Scene

All Three.js code (react-three-fiber) lives here and only here.
It loads after first paint, behind a still, and has a plain grid as the fallback where WebGL does not run.

- `storefront/`: the home page. The site opens on Luke's storefront at night; you walk in, first person, and through the gallery.
  - `StorefrontLoader.tsx`: the still at once, then the 3D scene, the grid fallback and the detail view.
  - `storefrontLayout.ts`: where you can walk, the paintings and the stops. `StorefrontModel.tsx` loads the Blender scene.
  - The scene comes from `luke-images/storefront/storefront.blend` (not committed): lighting baked into the textures in `public/scene/storefront/`.
- `sceneWorks.ts`: the small copy of each painting used in 3D (`public/scene/frames/`).
- Add `?fps` to the address to see the frame rate meter.
