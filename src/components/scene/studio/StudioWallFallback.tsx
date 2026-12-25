import Image from "next/image";
import { sceneWorks } from "../sceneWorks";
import styles from "./StudioWallFallback.module.css";

type StudioWallFallbackProps = { onOpenWork: (slug: string) => void };

// Shown when the 3D studio cannot run: the same paintings, as a plain grid. Each opens its details.
export function StudioWallFallback({ onOpenWork }: StudioWallFallbackProps) {
  return (
    <section className={styles.fallback} aria-labelledby="works-on-the-wall">
      <h2 id="works-on-the-wall" className={styles.heading}>
        Paintings
      </h2>
      <ul className={styles.grid}>
        {sceneWorks.map(({ work }) => (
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
