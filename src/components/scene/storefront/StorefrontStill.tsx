import Image from "next/image";
import styles from "./StorefrontStill.module.css";

type StorefrontStillProps = { isHidden: boolean };

// The opening still, rendered in Blender from the same camera as the 3D street.
// It is in the server HTML, so it shows at once, and fades out when the 3D street has drawn behind it.
export function StorefrontStill({ isHidden }: StorefrontStillProps) {
  return (
    <div className={styles.still} data-hidden={isHidden} aria-hidden="true">
      <Image
        className={styles.image}
        src="/scene/storefront/opening-2.webp"
        fill
        alt=""
        loading="eager"
        fetchPriority="high"
        sizes="100vw"
      />
    </div>
  );
}
