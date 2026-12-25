import Image from "next/image";
import styles from "./StudioPoster.module.css";

type StudioPosterProps = { isHidden: boolean };

// A still of the scene's first view: Luke in his pool of light on the dark wall.
// It is in the server HTML, so it shows at once, and fades out when the 3D scene has drawn.
export function StudioPoster({ isHidden }: StudioPosterProps) {
  return (
    <div className={styles.poster} data-hidden={isHidden} aria-hidden="true">
      <Image
        className={styles.figure}
        src="/scene/luke.webp"
        width={636}
        height={1182}
        alt=""
        loading="eager"
        fetchPriority="high"
        sizes="(max-aspect-ratio: 4/5) 28vh, 42vh"
      />
    </div>
  );
}
