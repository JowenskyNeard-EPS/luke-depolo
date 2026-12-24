// Color math for the token pipeline. No dependencies.
// OKLCH -> OKLab -> linear sRGB -> sRGB (formulas from Björn Ottosson).

export function oklchToLinearSrgb({ l, c, h }) {
  const hueInRadians = (h * Math.PI) / 180;
  const a = c * Math.cos(hueInRadians);
  const b = c * Math.sin(hueInRadians);

  const lCube = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mCube = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const sCube = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return {
    red: 4.0767416621 * lCube - 3.3077115913 * mCube + 0.2309699292 * sCube,
    green: -1.2684380046 * lCube + 2.6097574011 * mCube - 0.3413193965 * sCube,
    blue: -0.0041960863 * lCube - 0.7034186147 * mCube + 1.707614701 * sCube,
  };
}

const GAMUT_TOLERANCE = 0.001;

export function isInSrgbGamut(oklchColor) {
  const linear = oklchToLinearSrgb(oklchColor);
  return Object.values(linear).every(
    (channel) => channel >= -GAMUT_TOLERANCE && channel <= 1 + GAMUT_TOLERANCE,
  );
}

function clampToUnit(value) {
  return Math.min(1, Math.max(0, value));
}

function linearToGamma(channel) {
  return channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055;
}

export function oklchToHex(oklchColor) {
  const linear = oklchToLinearSrgb(oklchColor);
  const toHexPair = (channel) =>
    Math.round(clampToUnit(linearToGamma(clampToUnit(channel))) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHexPair(linear.red)}${toHexPair(linear.green)}${toHexPair(linear.blue)}`;
}

export function oklchToCss({ l, c, h }) {
  return `oklch(${l} ${c} ${h})`;
}

// WCAG 2 relative luminance and contrast ratio, from the sRGB value the browser shows.
function relativeLuminance(oklchColor) {
  const linear = oklchToLinearSrgb(oklchColor);
  const red = clampToUnit(linear.red);
  const green = clampToUnit(linear.green);
  const blue = clampToUnit(linear.blue);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(firstColor, secondColor) {
  const firstLuminance = relativeLuminance(firstColor);
  const secondLuminance = relativeLuminance(secondColor);
  const lighter = Math.max(firstLuminance, secondLuminance);
  const darker = Math.min(firstLuminance, secondLuminance);
  return (lighter + 0.05) / (darker + 0.05);
}
