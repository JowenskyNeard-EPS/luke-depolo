import { sceneWorks } from "../sceneWorks";
import styles from "./StudioWallFallback.module.css";

// Shown when the 3D studio cannot run. A plain list for now; step 2 adds the poster and images.
export function StudioWallFallback() {
  return (
    <section className={styles.fallback} aria-labelledby="works-on-the-wall">
      <h2 id="works-on-the-wall" className={styles.heading}>
        Paintings
      </h2>
      <ul className={styles.list}>
        {sceneWorks.map(({ work }) => (
          <li key={work.slug}>{work.title}</li>
        ))}
      </ul>
    </section>
  );
}
