# Scene
All Three.js code (react-three-fiber) lives here and only here.
It loads after first paint, has a poster fallback, does not run with reduced motion, and pauses off-screen.

- `studio/`: the studio wall on the home page. Luke's room first, then the gallery with the paintings on a wire. `studioLayout.ts` holds the positions.
- `studio/LukePrint.tsx`: Luke's photograph in the first room. `sceneWorks.ts`: which works hang on the wall.
- Add `?fps` to the address to see the frame rate meter.
