import Image from "next/image";
import { sceneWorks } from "../sceneWorks";
import styles from "./StudioWallFallback.module.css";

// Shown when the 3D studio cannot run: the same paintings, as a plain grid.
export function StudioWallFallback() {
  return (
    <section className={styles.fallback} aria-labelledby="works-on-the-wall">
      <h2 id="works-on-the-wall" className={styles.heading}>
        Paintings
      </h2>
      <ul className={styles.grid}>
        {sceneWorks.map(({ work }) => (
          <li key={work.slug} className={styles.item}>
            <Image
              className={styles.image}
              src={work.image.src}
              width={work.image.width}
              height={work.image.height}
              alt={work.alt}
              sizes="(max-width: 40rem) 50vw, 25vw"
            />
            <p className={styles.title}>{work.title ?? work.alt}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
