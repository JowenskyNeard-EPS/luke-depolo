import type { Metadata } from "next";
import { StudioWallLoader } from "@/components/scene/studio/StudioWallLoader";
import styles from "../../page.module.css";

// Prototype: walk through the gallery in first person (desktop and tablet). Not for launch.
export const metadata: Metadata = {
  title: "Prototype: walk the gallery",
  robots: { index: false, follow: false },
};

export default function WalkPrototypePage() {
  return (
    <main>
      <h1 className={styles.artistName}>Luke DePolo</h1>
      <StudioWallLoader experience="walk" />
    </main>
  );
}
