import assert from "node:assert/strict";
import { test } from "node:test";
import { contrastRatio, isInSrgbGamut, oklchToHex } from "./color.mjs";
import { checkContrast, checkGamut, findRawColors } from "./checks.mjs";
import { generateCss, generateTypescript, loadTokens } from "./generate.mjs";

const white = { l: 1, c: 0, h: 0 };
const black = { l: 0, c: 0, h: 0 };

test("converts white, black and sRGB red to hex", () => {
  assert.equal(oklchToHex(white), "#ffffff");
  assert.equal(oklchToHex(black), "#000000");
  assert.equal(oklchToHex({ l: 0.62796, c: 0.25768, h: 29.2339 }), "#ff0000");
});

test("contrast of white on black is 21:1 and is the same both ways", () => {
  assert.equal(contrastRatio(white, black).toFixed(2), "21.00");
  assert.equal(contrastRatio(black, white).toFixed(2), "21.00");
});

test("flags a color outside sRGB", () => {
  assert.equal(isInSrgbGamut({ l: 0.6, c: 0.37, h: 145 }), false);
  assert.equal(isInSrgbGamut({ l: 0.6, c: 0.05, h: 145 }), true);
});

test("finds raw colors and ignores tokens and comments", () => {
  assert.deepEqual(findRawColors("a { color: #fff; background: rgb(0 0 0); }"), ["#fff", "rgb("]);
  assert.deepEqual(findRawColors("a { color: var(--color-text); } /* #000 */"), []);
});

test("contrast check fails a low-contrast pair", () => {
  const tokens = {
    palette: { dark: { l: 0.2, c: 0, h: 0 }, almostDark: { l: 0.25, c: 0, h: 0 } },
    themes: { dark: { text: "almostDark", background: "dark" } },
    contrastPairs: [{ foreground: "text", background: "background", kind: "text" }],
  };
  assert.equal(checkContrast(tokens).length, 1);
});

test("generator fails loudly on an unknown palette name", () => {
  const tokens = structuredClone(loadTokens());
  tokens.themes.dark.text = "missing-color";
  assert.throws(() => generateCss(tokens), /unknown palette color "missing-color"/);
});

test("real tokens pass gamut and contrast, and output is stable", () => {
  const tokens = loadTokens();
  assert.deepEqual(checkGamut(tokens), []);
  assert.deepEqual(checkContrast(tokens), []);
  assert.equal(generateCss(tokens), generateCss(tokens));
  assert.match(generateCss(tokens), /--color-text: oklch\(/);
  assert.match(generateTypescript(tokens), /export const tokens = /);
});
