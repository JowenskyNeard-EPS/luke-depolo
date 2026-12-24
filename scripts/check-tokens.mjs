// Usage: npm run tokens:check. Exits with code 1 if any check fails.
import { checkContrast, checkDrift, checkGamut, checkRawColors } from "./tokens/checks.mjs";
import { loadTokens } from "./tokens/generate.mjs";

const tokens = loadTokens();
const checks = {
  "Generated files match tokens.json": checkDrift(tokens),
  "Palette is inside sRGB": checkGamut(tokens),
  "Contrast in both themes": checkContrast(tokens),
  "No raw colors in src CSS": checkRawColors(),
};

let failed = false;
for (const [checkName, problems] of Object.entries(checks)) {
  console.log(`${problems.length === 0 ? "PASS" : "FAIL"}  ${checkName}`);
  for (const problem of problems) console.log(`      ${problem}`);
  if (problems.length > 0) failed = true;
}
process.exit(failed ? 1 : 0);
