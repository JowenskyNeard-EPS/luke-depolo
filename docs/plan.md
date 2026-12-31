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
- [x] T4 CI on GitHub Actions: checks job (typecheck, lint, tokens:check, content:check, tests, build), browser job in the pinned Playwright Docker image (axe in both themes, every work image served), Lighthouse job (mobile: performance 95+, accessibility 95+, all scripts under 450 kB, which includes the 3D chunk).
- [ ] T4b Screenshot tests: add with the first real screen. Snapshot the poster, not WebGL. Add one load test for each work page when pages exist.

## Phase 2: Direction
- [x] Mood: dark, mystical and edgy. Skulls, graveyard feel, raw and expressive brushwork. Not classical. Effe Pinna's bold type and interaction fit this.
- [x] Write docs/brief.md and docs/direction.md
- [ ] Palette sampled from the paintings
- [x] Three directions for the opening scene: picked B, floating diorama (real 3D rug, chair and framed paintings, Luke as a cutout figure)

## Rule: ideas from outside sources
Templates and reference sites are reference only. Nothing is copied in.
- Built first as a prototype on its own branch and page; the home page stays untouched.
- Written by us, for this stack: tokens only, content rules respected.
- No new packages, no outside scripts, fonts or media URLs.
- Passes every local check and every CI job (Playwright, axe, Lighthouse).
- Reviewed by Sky on laptop and phone. Only after his OK does it move into the home page, in its own PR.

## Storefront opening (in progress)

The page will open on a street at night: an old storefront with whitewashed boards, a DEPOLO tag, a black band and a glowing glass front with Luke's paintings half seen inside. A still render covers the load; then an arrow points to the door and you walk in, first person, into the gallery.

- [x] References made with an image model from Sky's prompt (original building, original tag, no people), kept in luke-images/storefront (not committed). The real gallery photo they started from is reference only and never used.
- [x] Blender model: facade from the flat front view, aluminium shop window and open door, cast-iron column, front room, opening into a long back room, track lights, wet sidewalk, Luke's real paintings (the site's 768 px frames) on the walls. File: luke-images/storefront/storefront.blend (not committed). Render v5: Cycles, then grain, glow and vignette.
- [ ] Sky reviews the still; more passes as needed.
- [x] Walk-in prototype at /prototype/storefront (branch feat/storefront-walk): the Blender scene exported as one glTF file (public/scene/storefront/storefront.glb, about 160 KB at the time) with its Cycles light baked into four textures (about 320 KB as WebP). The still (opening.webp) covers the load; the 3D street fades in behind it from the same camera and lens, then eases to a walking view on the first step. Keys, Shift, taps and the arrows as in the walk; a chevron on the sidewalk points to the open door once all 22 paintings are on the wall, and the doorway stays closed until then. Phones get the storefront too, with taps and arrows. The rig is a copy of the walk's (one is deleted when Sky decides). The caption under the arrows now has its own dark backing too (it vanished over the pale gallery walls).
- [x] Sky chose the storefront (Dec 31). It is now the home page at /. Deleted: the walk prototype (/prototype/walk and its code) and the studio wall (wire, camera drift, Luke's print room, rug, chalk marks), with the images only they used. Kept: the archive, the detail view, the grid fallback and the guide card. The chalk marks are in git history (public/scene/studio/mark-*.webp) if the interior needs them.
- [x] Interior pass (Sky's references): rough warm stone walls and a stone column instead of white plaster; chalk over every wall, mostly Luke's own charcoal drawings turned into chalk (19, nudes included, his copies of other artists left out) with made-up tags in his style (DEPOLO with a crown, LDP, CHOICE, MEMENTO MORI, LUKE, a skull). The long back room is gone: a rough hole is broken through the back wall (chipped edges, rubble, bent rebar) into a separate room of about 7 by 5 m, darker than the front room so it reads deeper. 17 paintings: 10 in the front room, 7 in the back room. Re-baked; faces nobody sees were removed before baking so the chalk stays sharp. The files grew to about 1.1 MB (the chalk texture and the broken edge). The files now carry a version in their names (storefront-2.glb, opening-2.webp and so on), so browsers and the CDN never show the old bake first. Walking is faster (2.4 m/s, 4.8 with Shift, 2.4 on the arrows). The dev server now lets phones on the same Wi-Fi in (Next.js blocked them, so the page never started). Chalk canvases and the Blender files are in luke-images/storefront (not committed).

- [x] Polish (Sky, Dec 31): the street fills the screen (on the street the 3D view keeps the still's lens, so no empty night shows around the shop; the lens eases to the wider walking lens only as you step inside, and back as you step out, so walking on the street never zooms. Far from the shop you stay near its middle and can look up and down only a little; you can still turn all the way round; the street is crossed twice as fast, because the narrow lens makes walking there look slow). The paintings fade in one after another in tour order instead of popping in. Walking up to a painting (within 3 m, in front of you) or pointing at it makes it grow a little and brighten; the caption has a View tag after the title. An Archive link to /works sits top right, with "How to walk" just to its left: both plain text in the display font like the artist's name, no box, with a soft dark text shadow (on the name too) so they read over the bright street and stone. On phones and narrow tablets (under 48rem) all three drop to body size and How to walk is centred between the name and Archive. The works page header no longer folds on phones: the name and Pause / Wall share the first row, the filters get the second row on one line. Fixed the archive stutter on phones: the slow drift started again while a flick was still coasting and stopped it dead; now any scroll the drift did not make counts as the visitor's, so the drift waits until the page is still. Home page speed (Lighthouse fell to 0.75: LCP 3.3 s, TBT 710 ms, from the 3D scene starting up while the still painted): the 3D scene now starts once the page has loaded and the browser is idle, or on the first tap, click, key or scroll; textures are decoded off the main thread (ImageBitmap); phones and tablets get the interior texture at 2048 px (interior-2-2048.webp); the Archive link no longer preloads the works page. Then LCP (3.4 s) was the artist's name: Lighthouse counts every script that starts before the first paint, and the works data was the biggest of them. The grid and the detail view now load only when needed, so the works data is out of the home page's first download (early scripts about 265 KB to 150 KB). Decision (Sky, Dec 31): the home page performance budget is 0.9, not 0.95. It still scored 0.91 to 0.94 on Lighthouse's slow-phone test after the fixes; the storefront is a 3D scene meant mostly for computers. Every other budget stays, and /works keeps 0.95 (it scores 100).

## To do when the walk is decided

- [x] Decided on Dec 31: the storefront won; the walk prototype and the studio wall are deleted.

## Rule: contrast of anything on top of something else

The token contrast check only tests token pairs against the page background. It cannot see what is behind a button,
caption or hint that sits on top of the 3D scene, an image or video. So:

- Anything placed on top of the scene, an image or video gets its own solid or near-solid backing, so its contrast never depends on what is behind it.
- After any change to the scene's light, walls or colors, check every overlay against the darkest and the brightest part of the scene behind it (4.5:1 for text, 3:1 for controls and outlines), and look at it in the browser before reporting the change as done.

## Phase 3: Studio wall (opening scene and gallery)
- [x] Brief and direction written
- [x] Spike: floating diorama at /spike, lowest 60 fps on laptop and iPhone. Direction later changed.
- [x] Layout for phone and wide screens (floating diorama). Superseded.
- [x] Prototype: the studio wall at /prototype (dark plaster wall, chalk drawings, red rug, 12 unframed paintings on a wire under picture lights, Luke at the start, stop-to-stop movement). Approved.
- [x] Step 1: studio wall is the home page; /spike, /prototype, the floating-frame code and the frame token removed; fps meter behind ?fps
- [x] Step 2: poster (Luke on the wall, in the server HTML, fades out when the scene draws); grid of the paintings without WebGL or if the scene fails; reduced motion moves stop to stop with no animation. Pause: the browser already stops drawing in hidden tabs, and the scene fills the screen, so nothing extra.
- [ ] Step 3: tune light, chalk marks, rug and Luke's pool; check phone layout
- [x] Wall drifts slowly along the paintings when idle (starts after 4 s, pauses on input, turns at the ends)
- [x] Luke's room: his photograph as a large print (public/scene/luke-print.webp), a partition into the gallery, the wire and paintings only in the gallery, the slow walk only after the first arrow. Tried and dropped before: leaning out of a canvas, charcoal legs, stepping out of a canvas, a chest-up puppet, his self-portrait "Me" taped to the wall.
- [ ] Step 4: moved to Phase 4 (archive and detail view)
- [ ] First-person walk (desktop and tablet), prototype at /prototype/walk: a door between Luke's room and the gallery, WASD to walk and drag to look on desktop (half a circle, never behind you), tap the floor or a painting on tablets, arrows on every device, the slow walk in the gallery. Phones keep the wall with arrows. Luke's room: pale grained walls and ceiling, concrete floor, his black-and-white picture projected on the wall (sharp edges, blacks lifted to the wall's grey, the wall's grain showing through), no poster of Luke before the walk loads; a guide card on arrival shows the controls as keycaps (closes with its button, Escape or the first step; "How to walk" brings it back); the gallery: rug wall to wall, 38 paintings at their own widths on both long walls plus the far end wall, spaced evenly corner to corner (17 main, 4 end, 17 back; the tour goes down the main wall, across the end and back), walk freely with smooth speed-up and slow-down, Shift to run, turn with the left and right keys (or Q and E), no mouse needed (tablets drag to turn), all the way around; the door opens as you walk up from either side and guides you through, but only once every painting has loaded (the paintings start loading after Luke's room is on screen, about 2.2 MB in all); the slow walk starts after 8 s idle, the same plaster on every wall, a sliding door.
- [ ] Step 5: all works on the wall, not only 12. Revisit after the archive: the wall may stay a selection, with the archive showing everything

## Cleanup
- [ ] ESLint 10 vs eslint-config-next plugins that list ESLint 9 as a peer (ERESOLVE warnings on npm install). Lint works.

## Phase 4: Archive and detail view
See "The archive" in docs/direction.md.
- [ ] Prototype on its own branch: `/works` grid (true proportions, dark, soft edges, filters) and `/works/[slug]` (built, in review)
- [ ] Detail view: large image, caption, price and Buy only for works for sale, thumbnail strip, arrows and Escape
- [ ] Detail opens over the archive without a page load; a direct link opens the full page
- [x] Wall: selecting a painting opens the same detail view (arrows move through the 12 wall works; the address stays on the wall)
- [ ] Way in from the wall: scroll down or the Wall / Archive switch; the name moves into the header (reduced motion: no movement)
- [ ] Tests: Playwright and axe for filters, opening a work, arrows, Escape. Lighthouse covers /works.
- [ ] Questions for Luke before launch: sizes for 20 drawings, where the nudes go

## Phase 5: Drawings
- [ ] Drawings section. Idea: a 3D hand that draws each drawing (hardest part, do last)

## Phase 6: Pages
- [ ] Work page for each work: covered by the archive (Phase 4)
- [ ] About and contact (only real content from Luke)

## Phase 7: Launch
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
- 2026-12-24: Direction changed to the studio wall (walkable room, unframed paintings on a wire). Frames and the floating ring dropped. Prototype approved.

- 2026-12-24: Studio wall moved to the home page. Spike and prototype routes removed.
- 2026-12-24: Lighthouse script limit raised from 180 kB to 450 kB, because Lighthouse counts the 3D chunk on the home page. The 180 kB first-load goal stays.
- 2026-12-24: Step 2 done: poster, no-WebGL grid, reduced-motion stops.
- 2026-12-24: Added the rule for ideas from outside sources. The painting detail prototype was tried and dropped; step 4 is still open.
- 2026-12-25: Added the archive direction (all works, filters, detail view). Step 4 moved into it as Phase 4.
- 2026-12-25: Archive prototype built: /works with filters, detail over the archive, full work pages, thumbnail strip, tests. Lighthouse now also checks /works.
- 2026-12-25: Wall paintings open the detail view. Camera lean and Luke's turn toward the pointer made calmer.
- 2026-12-25: Wall drift added. Luke at the start: all variants dropped, to revisit; prototypes removed. Archive work count removed.
- 2026-12-25: Opening room: Luke's print alone, partition into the gallery. The draggable cutout of Luke was removed.
- 2026-12-25: First-person walk prototype at /prototype/walk.
- 2026-12-25: Rule added: check the contrast of everything that sits on top of the scene, images or video (the walk arrows had vanished on the darker room).
- 2026-12-31: Storefront opening started: references and a first Blender model (render v5) in luke-images/storefront.
- 2026-12-31: Storefront walk-in prototype at /prototype/storefront: baked glTF scene, still-to-3D fade, walk in through the door.
- 2026-12-31: The storefront is the home page. The walk prototype and the studio wall are deleted. Next: the interior pass (chalk graffiti on the walls).
- 2026-12-31: Interior pass: stone walls, Luke's chalk drawings and tags on the walls, a hole into a new back room in place of the long room, 17 paintings, new bake and opening still.
- 2026-12-31: Storefront polish: street fills the screen, paintings fade in, hover and View hints, Archive link top right.
- 2026-12-31: Home page performance budget lowered to 0.9 (3D storefront); /works stays at 0.95.
