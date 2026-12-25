import type { Metadata } from "next";
import { DetailPrototypeLoader } from "@/components/scene/studio/detail/DetailPrototypeLoader";
import styles from "../../page.module.css";

// Prototype: open a painting from the studio wall. Not for launch.
export const metadata: Metadata = {
  title: "Prototype: painting detail",
  robots: { index: false, follow: false },
};

export default function DetailPrototypePage() {
  return (
    <main>
      <h1 className={styles.artistName}>Luke DePolo</h1>
      <DetailPrototypeLoader />
    </main>
  );
}
