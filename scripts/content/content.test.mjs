import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { checkAltText, checkImages, checkSite, checkWorkFields, loadJson, paths } from "./checks.mjs";
import { jpegDimensions } from "./image-size.mjs";

const realWorks = loadJson(paths.works);
const validWork = structuredClone(realWorks[0]);

test("the real content passes every check", () => {
  assert.deepEqual(checkWorkFields(realWorks), []);
  assert.deepEqual(checkAltText(realWorks), []);
  assert.deepEqual(checkImages(realWorks), []);
  assert.deepEqual(checkSite(loadJson(paths.site)), []);
});

test("flags a duplicate slug and a bad price", () => {
  const second = { ...validWork, price: "about 900" };
  const problems = checkWorkFields([validWork, second]);
  assert.ok(problems.some((problem) => problem.includes("slug is used twice")));
  assert.ok(problems.some((problem) => problem.includes("price must look like")));
});

test("flags a work with neither title nor copyOf", () => {
  const problems = checkWorkFields([{ ...validWork, title: null, copyOf: null }]);
  assert.ok(problems.some((problem) => problem.includes("needs a title or copyOf")));
});

test("flags a copy that is not marked as a copy", () => {
  const problems = checkWorkFields([{ ...validWork, copyOf: "Rembrandt", isCopy: false }]);
  assert.ok(problems.some((problem) => problem.includes("isCopy must be true")));
});

test("flags missing alt text and alt text that is a file name", () => {
  assert.equal(checkAltText([{ ...validWork, alt: "" }]).length, 1);
  assert.equal(checkAltText([{ ...validWork, alt: "painting-01.jpg" }]).length, 1);
});

test("flags a missing image and a wrong stated size", () => {
  const publicFolder = mkdtempSync(join(tmpdir(), "works-"));
  mkdirSync(join(publicFolder, "works/paintings"), { recursive: true });
  const realImage = readFileSync(join(paths.publicFolder, validWork.image.src));
  writeFileSync(join(publicFolder, validWork.image.src), realImage);

  const wrongSize = { ...validWork, image: { ...validWork.image, width: 1 } };
  const missing = { ...validWork, slug: "missing", image: { ...validWork.image, src: "/works/paintings/none.jpg" } };
  const problems = checkImages([wrongSize, missing], publicFolder);
  assert.ok(problems.some((problem) => problem.includes("but works.json says")));
  assert.ok(problems.some((problem) => problem.includes("is missing")));
});

test("reads JPEG dimensions", () => {
  const size = jpegDimensions(readFileSync(join(paths.publicFolder, validWork.image.src)));
  assert.deepEqual(size, { width: validWork.image.width, height: validWork.image.height });
});
