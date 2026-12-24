# Tokens

`tokens.json` is the one source of truth for color, type, spacing and motion.

- `palette`: raw colors in OKLCH (l, c, h), sampled from Luke's paintings. Only themes use them.
- `themes`: semantic color roles (background, text, accent...) for dark (default) and light.
- `contrastPairs`: which roles must pass WCAG contrast (text 4.5:1, ui 3:1) in every theme.
- the other groups become plain CSS variables, for example `--space-3`.

## Commands
- `npm run tokens:build`: writes `src/styles/tokens.css` and `src/styles/tokens.ts`
- `npm run tokens:check`: fails on drift, gamut, contrast, or raw colors in `src/**/*.css`
- `npm test`: tests for the generator and checks

Components use `var(--color-text)` and the like, never palette names or raw colors.
