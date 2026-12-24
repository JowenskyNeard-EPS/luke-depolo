# Tests

Browser tests with Playwright and axe. They run in CI only (GitHub Actions), never on a local machine.

| File | Checks |
|---|---|
| `home.spec.ts` | The home page shows the name, and has no accessibility violations in the dark and light themes |
| `work-images.spec.ts` | Every work image is served as a JPEG |

Screenshot tests start with the first real screen (the opening scene).
When work pages exist, add one load test for each page.
