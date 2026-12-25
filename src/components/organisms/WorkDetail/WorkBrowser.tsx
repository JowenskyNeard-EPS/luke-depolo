"use client";

import Image, { getImageProps } from "next/image";
import { useCallback, useEffect, useState } from "react";
import { filterWorks, findWork, workHref, workTitle } from "@/content/archive";
import { useArchiveFilterFromUrl } from "@/content/useArchiveFilter";
import type { Work } from "@/content/works";
import styles from "./WorkBrowser.module.css";
import { DETAIL_IMAGE_SIZES, WorkDetailView } from "./WorkDetailView";

const THUMBNAILS_EACH_SIDE = 4;

type WorkBrowserProps = {
  initialSlug: string;
  headingId: string;
  // The works to move through. Default: the archive's current filter.
  works?: Work[];
  // Keep the address on /works/<slug>. Off on the wall, which stays on its own page.
  syncAddress?: boolean;
};

// Moves through works without loading a new page:
// the work changes in place, the address is updated, and the next images are loaded ahead.
export function WorkBrowser({ initialSlug, headingId, works, syncAddress = true }: WorkBrowserProps) {
  const filter = useArchiveFilterFromUrl();
  const list = works ?? filterWorks(filter);
  const [currentSlug, setCurrentSlug] = useState(initialSlug);
  const work = findWork(currentSlug) ?? list[0];
  const currentIndex = Math.max(0, list.findIndex((candidate) => candidate.slug === work.slug));
  const previous = list[(currentIndex - 1 + list.length) % list.length];
  const next = list[(currentIndex + 1) % list.length];
  const start = Math.max(0, Math.min(currentIndex - THUMBNAILS_EACH_SIDE, list.length - THUMBNAILS_EACH_SIDE * 2 - 1));
  const neighbours = list.slice(start, start + THUMBNAILS_EACH_SIDE * 2 + 1);

  const goTo = useCallback(
    (slug: string) => {
      setCurrentSlug(slug);
      if (!syncAddress) return;
      window.history.replaceState(null, "", workHref(slug, filter));
      const nextWork = findWork(slug);
      if (nextWork) document.title = `${workTitle(nextWork)} | Luke DePolo`;
    },
    [filter, syncAddress],
  );

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "ArrowLeft") goTo(previous.slug);
      if (event.key === "ArrowRight") goTo(next.slug);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goTo, previous, next]);

  // Load the previous and next large images ahead, so arrows never wait on the network.
  useEffect(() => {
    for (const neighbour of [previous, next]) {
      const { props } = getImageProps({
        src: neighbour.image.src,
        width: neighbour.image.width,
        height: neighbour.image.height,
        alt: "",
        sizes: DETAIL_IMAGE_SIZES,
      });
      const preload = new window.Image();
      preload.sizes = props.sizes ?? "";
      preload.srcset = props.srcSet ?? "";
      preload.src = props.src;
    }
  }, [previous, next]);

  const strip = (
    <nav className={styles.strip} aria-label="Other works">
      <button type="button" className={styles.arrow} onClick={() => goTo(previous.slug)}>
        ← <span className="visually-hidden">Previous: {workTitle(previous)}</span>
      </button>
      <ul className={styles.thumbnails}>
        {neighbours.map((neighbour) => (
          <li key={neighbour.slug}>
            <button
              type="button"
              className={styles.thumbnail}
              aria-current={neighbour.slug === work.slug ? "true" : undefined}
              onClick={() => goTo(neighbour.slug)}
            >
              <Image
                src={neighbour.image.src}
                width={48}
                height={48}
                alt={workTitle(neighbour)}
                className={styles.thumbnailImage}
              />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className={styles.arrow} onClick={() => goTo(next.slug)}>
        → <span className="visually-hidden">Next: {workTitle(next)}</span>
      </button>
    </nav>
  );

  return <WorkDetailView work={work} headingId={headingId} navigation={strip} />;
}
