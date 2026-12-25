"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ARCHIVE_FILTERS, filterWorks, workHref, type ArchiveFilter } from "@/content/archive";
import { useArchiveFilterFromUrl } from "@/content/useArchiveFilter";
import styles from "./ArchiveView.module.css";
import { useAutoDrift } from "./useAutoDrift";

const EAGER_IMAGE_COUNT = 12; // the first three rows on desktop

// All works in a calm grid at their true proportions, with filters in a small fixed header.
export function ArchiveView() {
  const filterFromUrl = useArchiveFilterFromUrl();
  // null: nothing chosen yet, so follow the address.
  const [chosenFilter, setChosenFilter] = useState<ArchiveFilter | null>(null);
  const filter = chosenFilter ?? filterFromUrl;
  const shownWorks = filterWorks(filter);
  const { isDriftAvailable, isPausedByVisitor, togglePause } = useAutoDrift();

  function chooseFilter(next: ArchiveFilter) {
    setChosenFilter(next);
    const url = new URL(window.location.href);
    if (next === "all") url.searchParams.delete("filter");
    else url.searchParams.set("filter", next);
    window.history.replaceState(null, "", url);
  }

  return (
    <>
      <header className={styles.header}>
        <Link href="/" className={styles.name}>
          Luke DePolo
        </Link>
        <nav aria-label="Filter works" className={styles.filters}>
          {ARCHIVE_FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className={styles.filter}
              aria-pressed={filter === id}
              onClick={() => chooseFilter(id)}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className={styles.headerEnd}>
          {isDriftAvailable && (
            <button type="button" className={styles.filter} aria-pressed={isPausedByVisitor} onClick={togglePause}>
              {isPausedByVisitor ? "Play" : "Pause"}
              <span className="visually-hidden"> scrolling</span>
            </button>
          )}
          <Link href="/" className={styles.wallLink}>
            Wall
          </Link>
        </div>
      </header>

      <h1 className="visually-hidden">Works by Luke DePolo</h1>

      <ul className={styles.grid}>
        {shownWorks.map((work, index) => (
          <li key={work.slug} className={styles.cell}>
            <Link href={workHref(work.slug, filter)} scroll={false} className={styles.work}>
              <Image
                className={styles.image}
                src={work.image.src}
                width={work.image.width}
                height={work.image.height}
                alt={work.alt}
                sizes="(max-width: 48rem) 45vw, 22vw"
                loading={index < EAGER_IMAGE_COUNT ? "eager" : "lazy"}
              />
            </Link>
          </li>
        ))}
      </ul>

      {/* Works fade into the background at the top and bottom of the screen. */}
      <div className={styles.edgeTop} aria-hidden="true" />
      <div className={styles.edgeBottom} aria-hidden="true" />
    </>
  );
}
