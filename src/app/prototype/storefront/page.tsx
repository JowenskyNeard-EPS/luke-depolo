import type { Metadata } from "next";
import { StudioWallLoader } from "@/components/scene/studio/StudioWallLoader";
import styles from "../../page.module.css";

// Prototype: open on Luke's storefront at night, then walk in, first person. Not for launch.
export const metadata: Metadata = {
  title: "Prototype: the storefront",
  robots: { index: false, follow: false },
};

export default function StorefrontPrototypePage() {
  return (
    <main>
      <h1 className={styles.artistName}>Luke DePolo</h1>
      <StudioWallLoader experience="storefront" />
    </main>
  );
}
