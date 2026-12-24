// Each check returns a list of problems. An empty list means the check passed.
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { jpegDimensions } from "./image-size.mjs";

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));

export const paths = {
  works: join(projectRoot, "src/content/works.json"),
  site: join(projectRoot, "src/content/site.json"),
  publicFolder: join(projectRoot, "public"),
};

export const MAXIMUM_IMAGE_BYTES = 600 * 1024;
const ALLOWED_IMAGE_FORMATS = [".jpg", ".jpeg"];
const CATEGORIES = ["painting", "drawing"];
const SECTIONS = ["paintings", "portfolio", "drawings"];
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PRICE_PATTERN = /^(?:\$[\d,]+|NFS)$/;

export function loadJson(filePath) {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

function isTextOrNull(value) {
  return value === null || (typeof value === "string" && value.trim() !== "");
}

export function checkWorkFields(works) {
  const problems = [];
  const seenSlugs = new Set();
  for (const work of works) {
    const label = work.slug || "(no slug)";
    if (!SLUG_PATTERN.test(work.slug ?? "")) problems.push(`${label}: slug must be lowercase words joined by "-".`);
    if (seenSlugs.has(work.slug)) problems.push(`${label}: slug is used twice.`);
    seenSlugs.add(work.slug);
    if (!CATEGORIES.includes(work.category)) problems.push(`${label}: category must be ${CATEGORIES.join(" or ")}.`);
    if (!SECTIONS.includes(work.section)) problems.push(`${label}: section must be one of ${SECTIONS.join(", ")}.`);
    for (const field of ["title", "medium", "size", "note", "copyOf"]) {
      if (!isTextOrNull(work[field])) problems.push(`${label}: ${field} must be text or null, not empty.`);
    }
    if (!work.title && !work.copyOf) problems.push(`${label}: needs a title or copyOf.`);
    if (work.year !== null && !(Number.isInteger(work.year) && work.year >= 1900 && work.year <= 2100)) {
      problems.push(`${label}: year must be a 4-digit year or null.`);
    }
    if (work.price !== null && !PRICE_PATTERN.test(work.price)) problems.push(`${label}: price must look like $950 or NFS.`);
    if (typeof work.isCopy !== "boolean") problems.push(`${label}: isCopy must be true or false.`);
    if (work.copyOf && !work.isCopy) problems.push(`${label}: has copyOf, so isCopy must be true.`);
    if (work.purchaseUrl !== null && !String(work.purchaseUrl).startsWith("https://www.paypal.com/")) {
      problems.push(`${label}: purchaseUrl must be a PayPal https link or null.`);
    }
    if (work.purchaseUrl && work.price === "NFS") problems.push(`${label}: is NFS but has a purchase link.`);
  }
  return problems;
}

export function checkAltText(works) {
  return works
    .filter((work) => typeof work.alt !== "string" || work.alt.trim().length < 10 || /\.(jpe?g|png|webp)$/i.test(work.alt))
    .map((work) => `${work.slug}: alt text is missing, too short, or a file name.`);
}

export function checkImages(works, publicFolder = paths.publicFolder) {
  const problems = [];
  for (const work of works) {
    const image = work.image ?? {};
    const filePath = join(publicFolder, image.src ?? "");
    if (!image.src?.startsWith("/works/")) {
      problems.push(`${work.slug}: image.src must start with /works/.`);
      continue;
    }
    if (!ALLOWED_IMAGE_FORMATS.includes(extname(filePath).toLowerCase())) {
      problems.push(`${work.slug}: image must be ${ALLOWED_IMAGE_FORMATS.join(" or ")}.`);
      continue;
    }
    if (!existsSync(filePath)) {
      problems.push(`${work.slug}: image file ${image.src} is missing.`);
      continue;
    }
    const fileSize = statSync(filePath).size;
    if (fileSize > MAXIMUM_IMAGE_BYTES) {
      problems.push(`${work.slug}: image is ${Math.round(fileSize / 1024)} KB, the limit is ${MAXIMUM_IMAGE_BYTES / 1024} KB.`);
    }
    const actual = jpegDimensions(readFileSync(filePath));
    if (actual.width !== image.width || actual.height !== image.height) {
      problems.push(`${work.slug}: image is ${actual.width}x${actual.height}, but works.json says ${image.width}x${image.height}.`);
    }
  }
  return problems;
}

export function checkSite(site) {
  const problems = [];
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(site.email ?? "")) problems.push("site.json: email is not valid.");
  for (const field of ["instagram", "facebook"]) {
    if (!String(site[field] ?? "").startsWith("https://")) problems.push(`site.json: ${field} must be an https link.`);
  }
  for (const field of ["artist", "location", "socialHandle", "contactNote"]) {
    if (!isTextOrNull(site[field]) || site[field] === null) problems.push(`site.json: ${field} is missing.`);
  }
  return problems;
}
