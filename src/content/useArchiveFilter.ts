"use client";

import { useSyncExternalStore } from "react";
import { toArchiveFilter, type ArchiveFilter } from "./archive";

const subscribeToNothing = () => () => {};
const readFilterParam = () => new URLSearchParams(window.location.search).get("filter");

// The filter from the address. "all" on the server, so the full grid is in the server HTML.
export function useArchiveFilterFromUrl(): ArchiveFilter {
  const value = useSyncExternalStore(subscribeToNothing, readFilterParam, () => null);
  return toArchiveFilter(value);
}
