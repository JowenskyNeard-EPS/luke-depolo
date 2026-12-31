# Luke DePolo

Showroom site for the painter Luke DePolo (Charleston, SC): oil paintings and charcoal drawings.
The home page opens on Luke's storefront at night, a street in 3D. You walk in through the open door, first person, into the gallery with his paintings.

## Stack
- Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), CSS Modules. No Tailwind.
- three.js and @react-three/fiber (pinned) for the storefront. No drei.
- Design tokens in OKLCH, generated to CSS and TypeScript.
- Fonts: Tanker (titles) and Switzer (body), from Fontshare, self-hosted with next/font.
- Hosted on Vercel. CI on GitHub Actions.

## Commands
| Command | What it does |
|---|---|
| `npm install` | Installs the packages (Node 22) |
| `npm run dev` | Local dev server |
| `npm run build` then `npm start` | Production build and server. Add `-- -H 0.0.0.0` to open it on a phone on the same network |
| `npm run typecheck` | Next.js route types, then TypeScript |
| `npm run lint` | ESLint, zero warnings allowed |
| `npm run tokens:build` | Generates `src/styles/tokens.css` and `tokens.ts` from `tokens/tokens.json` |
| `npm run tokens:check` | Token drift, color gamut, WCAG contrast in both themes, no raw colors in CSS |
| `npm run content:check` | Every work has its fields, alt text and a valid image |
| `npm test` | Unit tests for the token and content scripts |
| `npm run test:e2e` | Playwright. CI only, do not run locally |

## Pages
| Route | What it is |
|---|---|
| `/` | The storefront. Shows the still first, then the 3D street and gallery. Without WebGL, a grid of the paintings. Selecting a painting opens its details |
| `/works` | The archive: all works, filters, and a detail view over the grid |
| `/works/[slug]` | One work, as a full page |

Add `?fps` to the address to see the frame rate meter.

## How the storefront works
- **Still:** a render of the storefront from Blender, in the server HTML, so something shows at once. The 3D street fades in behind it from the same camera and lens.
- **Scene:** one glTF file exported from Blender (`public/scene/storefront/`), with the Cycles lighting baked into four textures, so it looks like the render and stays light. It loads only if the browser can create a WebGL context. If it fails, an error boundary shows the grid instead of an error page.
- **Paintings:** load after the street is on screen. The doorway opens once all of them are on the walls; a chevron on the sidewalk points to the door.
- **Movement:** arrow keys or W A S D walk, left and right turn, Shift runs, click a painting to open it. Touch: tap the floor to walk, drag to look. The on-screen arrows step from painting to painting. When idle, the camera drifts slowly along the paintings.
- **Reduced motion:** no fades or easing; the camera jumps from stop to stop.
- **Source:** `luke-images/storefront/storefront.blend` (not committed). Edit there, bake, export.

## Folders
- `src/app`: routes, global CSS and fonts
- `src/components`: atomic design (atoms, molecules, organisms, templates). `organisms/Archive` and `organisms/WorkDetail` hold the archive and the detail view
- `src/components/scene`: all three.js code. `storefront/` holds the home page scene
- `src/content`: `works.json` (100 works) and `site.json`, with types
- `src/styles`: generated tokens. Do not edit by hand
- `tokens/`, `scripts/`: the token source, and the token and content generators and checks
- `tests/`: Playwright and axe tests (CI only)
- `public/works/`: web copies of the works. `public/scene/`: the storefront model, its textures and the painting textures
- `docs/`: the plan, brief, direction and content questions for Luke
- `luke-images/`, `tools/`: reference images and the scrape scripts. Never committed

## CI
Every pull request runs three jobs:
1. **Checks:** typecheck, lint, tokens:check, content:check, unit tests and a production build.
2. **Browser tests:** Playwright in the pinned Playwright Docker image. axe in both themes, every work image served, the archive and the detail view.
3. **Lighthouse (mobile):** performance and accessibility 95+, best practices and SEO 90+, all scripts under 450 kB.

## Working rules
- All changes go through a branch and a pull request into `main`. Only the owner merges.
- Tokens only: no raw colors in CSS.
- Titles stay as Luke wrote them, typos included. Nothing is invented. Copies are labeled as copies.
- Ideas from outside sources (templates, reference sites) are reference only. They are rebuilt as a prototype first and must pass every check. See `docs/plan.md`.
- The full plan, status and changelog are in `docs/plan.md`.
