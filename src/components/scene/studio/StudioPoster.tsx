import Image from "next/image";
import styles from "./StudioPoster.module.css";

type StudioPosterProps = { isHidden: boolean };

// A still of the scene's first view: Luke's print on the dark wall, under its light.
// It is in the server HTML, so it shows at once, and fades out when the 3D scene has drawn.
export function StudioPoster({ isHidden }: StudioPosterProps) {
  return (
    <div className={styles.poster} data-hidden={isHidden} aria-hidden="true">
      <Image
        className={styles.print}
        src="/scene/luke-print.webp"
        width={960}
        height={1200}
        alt=""
        loading="eager"
        fetchPriority="high"
        sizes="(max-aspect-ratio: 4/5) 29vh, 41vh"
      />
    </div>
  );
}
