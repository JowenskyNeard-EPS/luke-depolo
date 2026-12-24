# Scripts

These scripts keep the design system honest. Colors, type, spacing and motion are defined once, turned into code automatically, and checked before anything ships.

## How they connect

```mermaid
flowchart LR
  source["tokens.json<br/>The design decisions<br/>(colors from Luke's paintings)"]
  build["build-tokens<br/>Turns decisions into code"]
  output["Site styles<br/>and 3D scene values"]
  check["check-tokens<br/>Quality gate"]
  pass["Ready to ship"]
  fail["Blocked, with the reason"]

  source --> build --> output
  source --> check
  output --> check
  check -- all pass --> pass
  check -- any fail --> fail
```

## What each script does

| Script | In plain words |
|---|---|
| **build-tokens** | Reads the design decisions and writes the styles the site and the 3D scene use. One change here updates the whole site. |
| **check-tokens** | The quality gate. Blocks a change if the styles are out of date, text is hard to read, a color cannot show on a normal screen, or a component skips the design system. |
| color | The color math the other two use: converts colors and measures readability (contrast). |
| generate | Writes the style files. Used by build-tokens, and by check-tokens to compare. |
| checks | The four rules that check-tokens runs. |
| tests | Proves the color math and the four rules work. |
| **check-content** | The quality gate for the works: every work has valid details and alt text, and every image exists, is a JPEG, is under 600 KB and matches its stated size. |
| content checks, image-size | The content rules, and a reader for JPEG sizes. Used by check-content. |

## The four rules

| Rule | Why it matters |
|---|---|
| Up to date | The live styles always match the design decisions. |
| Readable | Text passes accessibility contrast (WCAG AA) in dark and light themes. |
| Shows correctly | Every color displays the same on any normal screen. |
| No shortcuts | Components use design tokens, never hand-typed colors. |

## Commands

| Command | Does |
|---|---|
| `npm run tokens:build` | Run build-tokens |
| `npm run tokens:check` | Run the quality gate |
| `npm run content:check` | Run the content quality gate |
| `npm test` | Run the tests |

The scrape scripts are in `tools/`, which is not in the repo.
