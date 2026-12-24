// Usage: npm run tokens:build
import { writeFileSync } from "node:fs";
import { generateCss, generateTypescript, loadTokens, paths } from "./tokens/generate.mjs";

const tokens = loadTokens();
writeFileSync(paths.css, generateCss(tokens));
writeFileSync(paths.typescript, generateTypescript(tokens));
console.log("Wrote src/styles/tokens.css and src/styles/tokens.ts");
