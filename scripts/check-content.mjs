// Usage: npm run content:check. Exits with code 1 if any check fails.
import { checkAltText, checkImages, checkSite, checkWorkFields, loadJson, paths } from "./content/checks.mjs";

const works = loadJson(paths.works);
const site = loadJson(paths.site);
const checks = {
  [`Work details are valid (${works.length} works)`]: checkWorkFields(works),
  "Every work has alt text": checkAltText(works),
  "Images exist, are JPEG, under the size limit, and match their stated size": checkImages(works),
  "Site contact details are valid": checkSite(site),
};

let failed = false;
for (const [checkName, problems] of Object.entries(checks)) {
  console.log(`${problems.length === 0 ? "PASS" : "FAIL"}  ${checkName}`);
  for (const problem of problems) console.log(`      ${problem}`);
  if (problems.length > 0) failed = true;
}
process.exit(failed ? 1 : 0);
