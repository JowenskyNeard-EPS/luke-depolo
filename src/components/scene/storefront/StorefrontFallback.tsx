import Image from "next/image";
import { storefrontPaintings } from "./storefrontLayout";
import styles from "./StorefrontFallback.module.css";

type StorefrontFallbackProps = { onOpenWork: (slug: string) => void };

// Shown when the 3D storefront cannot run: the same paintings, as a plain grid. Each opens its details.
export function StorefrontFallback({ onOpenWork }: StorefrontFallbackProps) {
  return (
    <section className={styles.fallback} aria-labelledby="works-in-the-gallery">
      <h2 id="works-in-the-gallery" className={styles.heading}>
        Paintings
      </h2>
      <ul className={styles.grid}>
        {storefrontPaintings.map(({ sceneWork: { work } }) => (
          <li key={work.slug} className={styles.item}>
            <button type="button" className={styles.select} onClick={() => onOpenWork(work.slug)}>
              <Image
                className={styles.image}
                src={work.image.src}
                width={work.image.width}
                height={work.image.height}
                alt=""
                sizes="(max-width: 40rem) 50vw, 25vw"
              />
              <span className={styles.title}>{work.title ?? work.alt}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
