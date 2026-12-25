// Filters and order for the archive. Shared by the grid, the detail view and its thumbnail strip.
import { works, type Work } from "./works";

export const ARCHIVE_FILTERS = [
  { id: "all", label: "All" },
  { id: "paintings", label: "Paintings" },
  { id: "drawings", label: "Drawings" },
  { id: "for-sale", label: "For sale" },
] as const;

export type ArchiveFilter = (typeof ARCHIVE_FILTERS)[number]["id"];

// Only works with a purchase link are for sale (a price can also read "NFS").
export function isForSale(work: Work) {
  return Boolean(work.price && work.purchaseUrl);
}

export function toArchiveFilter(value: string | null | undefined): ArchiveFilter {
  return ARCHIVE_FILTERS.some((filter) => filter.id === value) ? (value as ArchiveFilter) : "all";
}

export function filterWorks(filter: ArchiveFilter): Work[] {
  if (filter === "paintings") return works.filter((work) => work.category === "painting");
  if (filter === "drawings") return works.filter((work) => work.category === "drawing");
  if (filter === "for-sale") return works.filter(isForSale);
  return works;
}

export function findWork(slug: string) {
  return works.find((work) => work.slug === slug) ?? null;
}

// The link to a work keeps the filter, so the thumbnail strip moves through the same set.
export function workHref(slug: string, filter: ArchiveFilter) {
  return filter === "all" ? `/works/${slug}` : `/works/${slug}?filter=${filter}`;
}

export function workTitle(work: Work) {
  return work.title ?? work.alt;
}
