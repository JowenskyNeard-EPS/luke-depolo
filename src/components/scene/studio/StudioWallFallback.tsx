import Image from "next/image";
import { sceneWorks } from "../sceneWorks";
import type { ScreenRect } from "./HangingPainting";
import styles from "./StudioWallFallback.module.css";

type StudioWallFallbackProps = { onSelect?: (slug: string, screenRect: ScreenRect) => void };

function screenRectOf(element: HTMLElement): ScreenRect {
  const box = element.getBoundingClientRect();
  return { top: box.top, left: box.left, right: window.innerWidth - box.right, bottom: window.innerHeight - box.bottom };
}

// Shown when the 3D studio cannot run: the same paintings, as a plain grid.
// With onSelect (prototype), each painting is a button that opens the detail view.
export function StudioWallFallback({ onSelect }: StudioWallFallbackProps) {
  return (
    <section className={styles.fallback} aria-labelledby="works-on-the-wall">
      <h2 id="works-on-the-wall" className={styles.heading}>
        Paintings
      </h2>
      <ul className={styles.grid}>
        {sceneWorks.map(({ work }) => (
          <li key={work.slug} className={styles.item}>
            {onSelect ? (
              <button
                type="button"
                className={styles.select}
                onClick={(event) => onSelect(work.slug, screenRectOf(event.currentTarget.querySelector("img") ?? event.currentTarget))}
              >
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
            ) : (
              <>
                <Image
                  className={styles.image}
                  src={work.image.src}
                  width={work.image.width}
                  height={work.image.height}
                  alt={work.alt}
                  sizes="(max-width: 40rem) 50vw, 25vw"
                />
                <p className={styles.title}>{work.title ?? work.alt}</p>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
