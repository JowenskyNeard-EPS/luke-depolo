import Image from "next/image";
import type { ReactNode } from "react";
import { isForSale, workTitle } from "@/content/archive";
import type { Work } from "@/content/works";
import styles from "./WorkDetailView.module.css";

export const DETAIL_IMAGE_SIZES = "(max-width: 48rem) 92vw, 70vw";

type WorkDetailViewProps = {
  work: Work;
  headingId: string;
  navigation: ReactNode;
};

// One large image with a small caption aligned to its edge, and the navigation under it.
// The image sits in a box of fixed height, so changing works never moves the layout.
export function WorkDetailView({ work, headingId, navigation }: WorkDetailViewProps) {
  const details = [work.medium, work.size, work.year ? String(work.year) : null].filter(Boolean);

  return (
    <div className={styles.view}>
      <div className={styles.stage}>
        {/* The key starts the fade again for each work. */}
        <Image
          key={work.slug}
          className={styles.image}
          src={work.image.src}
          width={work.image.width}
          height={work.image.height}
          alt={work.alt}
          sizes={DETAIL_IMAGE_SIZES}
          loading="eager"
          fetchPriority="high"
        />
      </div>
      <div className={styles.caption}>
        <h2 id={headingId} className={work.title ? styles.title : "visually-hidden"}>
          {workTitle(work)}
        </h2>
        {details.length > 0 && <p>{details.join(", ")}</p>}
        {work.isCopy && <p>Master copy</p>}
        {work.note && <p className={styles.note}>{work.note}</p>}
        {work.price && <p>{work.price}</p>}
        {isForSale(work) && (
          <p>
            <a className={styles.buy} href={work.purchaseUrl ?? undefined} target="_blank" rel="noopener noreferrer">
              Buy<span className="visually-hidden"> {workTitle(work)} (opens in a new tab)</span>
            </a>
          </p>
        )}
      </div>
      <div className={styles.navigation}>{navigation}</div>
    </div>
  );
}
