// Each check returns a list of problems. An empty list means the check passed.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { contrastRatio, isInSrgbGamut } from "./color.mjs";
import { generateCss, generateTypescript, paths } from "./generate.mjs";

const MINIMUM_CONTRAST = { text: 4.5, ui: 3 };

export function checkDrift(tokens) {
  const problems = [];
  const expectedFiles = [
    [paths.css, generateCss(tokens)],
    [paths.typescript, generateTypescript(tokens)],
  ];
  for (const [filePath, expectedContent] of expectedFiles) {
    let actualContent = "";
    try {
      actualContent = readFileSync(filePath, "utf8");
    } catch {
      problems.push(`${relative(paths.projectRoot, filePath)} is missing. Run npm run tokens:build.`);
      continue;
    }
    if (actualContent !== expectedContent) {
      problems.push(`${relative(paths.projectRoot, filePath)} does not match tokens.json. Run npm run tokens:build.`);
    }
  }
  return problems;
}

export function checkGamut(tokens) {
  return Object.entries(tokens.palette)
    .filter(([, color]) => !isInSrgbGamut(color))
    .map(([name]) => `Palette color "${name}" is outside the sRGB gamut. Lower its chroma.`);
}

export function checkContrast(tokens) {
  const problems = [];
  for (const themeName of Object.keys(tokens.themes)) {
    const theme = tokens.themes[themeName];
    for (const pair of tokens.contrastPairs) {
      const foreground = tokens.palette[theme[pair.foreground]];
      const background = tokens.palette[theme[pair.background]];
      const ratio = contrastRatio(foreground, background);
      const minimum = MINIMUM_CONTRAST[pair.kind];
      if (ratio < minimum) {
        problems.push(
          `${themeName}: ${pair.foreground} on ${pair.background} is ${ratio.toFixed(2)}:1, needs ${minimum}:1 (${pair.kind}).`,
        );
      }
    }
  }
  return problems;
}

// Colors in component and page CSS must come from tokens.
const RAW_COLOR_PATTERN = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/g;

export function findRawColors(cssText) {
  const withoutComments = cssText.replace(/\/\*[\s\S]*?\*\//g, "");
  return withoutComments.match(RAW_COLOR_PATTERN) ?? [];
}

function listCssFiles(folder) {
  return readdirSync(folder).flatMap((name) => {
    const fullPath = join(folder, name);
    if (statSync(fullPath).isDirectory()) return listCssFiles(fullPath);
    return name.endsWith(".css") ? [fullPath] : [];
  });
}

export function checkRawColors() {
  const problems = [];
  for (const filePath of listCssFiles(join(paths.projectRoot, "src"))) {
    if (filePath === paths.css) continue;
    const rawColors = findRawColors(readFileSync(filePath, "utf8"));
    if (rawColors.length > 0) {
      problems.push(`${relative(paths.projectRoot, filePath)} has raw colors: ${rawColors.join(", ")}. Use a token.`);
    }
  }
  return problems;
}
