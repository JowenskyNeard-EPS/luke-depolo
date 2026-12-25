# Plan

The single source for what we build and in which order.
Update this file in the same change whenever a decision or a step changes.
Add one line to the Changelog at the bottom for each change.

Status: [x] done · [ ] to do · [~] in progress · [?] open decision

## Locked decisions
- Next.js 16 (App Router), TypeScript strict, deploy on Vercel. No static export (it turns off image optimization).
- CSS Modules. No Tailwind.
- Atomic design: atoms, molecules, organisms, templates. All Three.js in src/components/scene/.
- Design system first. One token source in OKLCH generates the CSS (with sRGB fallback) and TypeScript. Components use tokens only, from the first use.
- Three.js through react-three-fiber. GSAP for scroll scenes. Motion for UI state and route transitions. Never two motion libraries on one element.
- Local checks: typecheck, lint, tokens:check, content:check, test. Playwright, axe and Lighthouse run in CI only, on each PR.
- Code: simple and readable, descriptive names, the plain approach over the clever one. No abstraction until the third repeat.
- Git: every change goes through a branch and a PR into main. Nobody pushes to main directly. The owner merges.
- luke-images/ (reference) and tools/ (scrape scripts) are not committed. Optimized web copies go in public/works/.
- Content integrity: never invent titles, sizes, prices, bios or quotes. Copies of master works are labeled as copies.
- Themes: dark is the default. Light theme with data-theme="light" on <html>.
- Fonts: Fontshare files are in the private repo. Remove src/app/fonts/ before the repo ever becomes public.
- Performance: text visible before WebGL. First Load JS under 180 kB gzip, without the 3D chunk. Lighthouse 95+ on mobile.

## Phase 0: Reference
- [x] Download Luke's site images: 91 works (about 69 paintings, 22 drawings) in luke-images/
- [x] Two images of Luke: photo on his chair in his studio, self-portrait with skull
- [x] Inspiration: Chris Williams (floating field), Michelle Kaye (works hung on wires), Effe Pinna (interactive figure, bold type)

## Phase 1: Foundation
- [x] T1 Project setup: Next.js, folders, Text atom, typecheck, lint
- [x] T2 Tokens: OKLCH source (tokens/tokens.json), generator for CSS (sRGB fallback) and TS, checks for drift, gamut, contrast (4.5:1 text, 3:1 UI, both themes) and raw colors in src CSS, 7 generator tests. Palette sampled from the paintings (MVP, can change).
- [x] T2b Fonts: Tanker (titles) and Switzer (body) from Fontshare, through next/font/local, added as tokens
- [x] T3 Content: 100 works (38 paintings page, 32 portfolio, 30 drawings) in src/content/works.json with typed access (works.ts), contact details in site.json, web images (longest side 1600 px, under 600 KB) in public/works/. content:check validates fields, alt text, image files, sizes and dimensions. Open items for Luke in docs/content-flags.md.
- [x] T4 CI on GitHub Actions: checks job (typecheck, lint, tokens:check, content:check, tests, build), browser job in the pinned Playwright Docker image (axe in both themes, every work image served), Lighthouse job (mobile: performance 95+, accessibility 95+, scripts under 180 kB).
- [ ] T4b Screenshot tests: add with the first real screen. Snapshot the poster, not WebGL. Add one load test for each work page when pages exist.

## Phase 2: Direction
- [x] Mood: dark, mystical and edgy. Skulls, graveyard feel, raw and expressive brushwork. Not classical. Effe Pinna's bold type and interaction fit this.
- [x] Write docs/brief.md and docs/direction.md
- [ ] Palette sampled from the paintings
- [x] Three directions for the opening scene: picked B, floating diorama (real 3D rug, chair and framed paintings, Luke as a cutout figure)

## Phase 3: Opening scene
- Concept: Luke sits on his chair in the center. His room floats in an empty space, the red rug as the floor, his framed paintings around him.
- Build: direction B. Luke as a cutout figure (mask from PhotoCraft, cleaned by hand). Rug, chair and 8 to 12 framed paintings in real 3D. Scroll moves the camera through the frames into the gallery.
- Interaction: he looks at the cursor. Drag him; on release he floats back to his chair (no throw).
- [x] Spike first: test 60 fps on a mid laptop and a phone (the owner measures). Stop if it fails. Spike page: /spike (Luke cutout, 12 framed paintings, fps meter). Result: lowest 60 fps on the owner's laptop and iPhone. Passed. 3D chunk: 240 kB gzip, loaded after first paint.
- [x] Real scene, step 1: layout for phone (8 frames) and wide screens (12 frames), placed by screen position, camera moves back on narrower screens. Phone frames may run off the edge for now.
- [ ] Step 2: gold frames with a bevel, light on Luke
- [ ] Step 3: depth: red rug floor, mist, dust in the light
- [ ] Step 4: poster fallback and the plain path without WebGL, reduced-motion still frame, pause off-screen
- [ ] Step 5: scroll moves the camera through the frames toward the gallery

## Cleanup
- [ ] ESLint 10 vs eslint-config-next plugins that list ESLint 9 as a peer (ERESOLVE warnings on npm install). Lint works.

## Phase 4: Gallery
- [ ] Paintings float in an open field. Click one to see it flat and clear.
- [ ] Drawings section. Idea: a 3D hand that draws each drawing (hardest part, do last)

## Phase 5: Pages
- [ ] Work page for each work
- [ ] About and contact (only real content from Luke)

## Phase 6: Launch
- [ ] Vercel deploy
- [ ] Domain: https://lukedepoloart.com (without www) has no working TLS. Fix it or redirect it to www.

## Open questions for Luke
See docs/content-flags.md. Answered: titles, sizes and prices come from his old site; buyers pay through PayPal links (36 paintings).

## Changelog
- 2026-12-24: Plan created. T1 done.
- 2026-12-24: Mood decided: dark, mystical, edgy (not classical).
- 2026-12-24: Private repo created: github.com/JowenskyNeard-EPS/luke-depolo. Agents must not add Co-authored-by trailers.
- 2026-12-24: Rule added: changes go through PRs, never directly into main.
- 2026-12-24: T2 tokens done. Dark default theme. Fonts moved to T2b.
- 2026-12-24: T2b fonts done: Tanker and Switzer.
- 2026-12-24: tools/ untracked. T3 content done. Next.js dev badge hidden.
- 2026-12-24: T4 CI done. Screenshot tests moved to T4b (no real screens yet).
- 2026-12-24: Brief and direction written. Opening scene: direction B, floating diorama.
- 2026-12-24: Spike built at /spike. Added three, @react-three/fiber. Waiting for fps numbers.
- 2026-12-24: Spike passed: lowest 60 fps on laptop and iPhone.
- 2026-12-24: Real scene step 1 (layout) built.
- 2026-12-24: Step 1 layout approved.
