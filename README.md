# Luke DePolo

Showroom site for the painter Luke DePolo (Charleston, SC): oil paintings and charcoal drawings.
The home page is a 3D studio wall. You start in a small room with Luke's photograph, then walk through into the gallery, where his paintings hang from a wire under small picture lights.

## Stack
- Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), CSS Modules. No Tailwind.
- three.js and @react-three/fiber (pinned) for the studio wall. No drei.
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
| `/` | The studio wall. Shows a poster first, then the 3D scene. Without WebGL, a grid of the paintings. Selecting a painting opens its details |
| `/works` | The archive: all works, filters, and a detail view over the grid |
| `/works/[slug]` | One work, as a full page |

Add `?fps` to the address to see the frame rate meter.

## How the studio wall works
- **Poster:** a still of Luke's print on the wall, in the server HTML, so something shows at once. It fades out when the 3D scene has drawn.
- **Scene:** loads only if the browser can create a WebGL context. If it fails, an error boundary shows the grid instead of an error page.
- **Light:** the pools of light are painted into the wall texture, not real lights, so the scene stays fast on phones.
- **Movement:** scroll, swipe, arrow keys or the buttons move from stop to stop. In the gallery, when idle, the camera drifts slowly along the paintings.
- **Reduced motion:** no sway and no glide. The camera jumps from stop to stop.

## Folders
- `src/app`: routes, global CSS and fonts
- `src/components`: atomic design (atoms, molecules, organisms, templates). `organisms/Archive` and `organisms/WorkDetail` hold the archive and the detail view
- `src/components/scene`: all three.js code. `studio/` holds the wall
- `src/content`: `works.json` (100 works) and `site.json`, with types
- `src/styles`: generated tokens. Do not edit by hand
- `tokens/`, `scripts/`: the token source, and the token and content generators and checks
- `tests/`: Playwright and axe tests (CI only)
- `public/works/`: web copies of the works. `public/scene/`: the textures for the studio wall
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
