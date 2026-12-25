import { StudioWallLoader } from "@/components/scene/studio/StudioWallLoader";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main>
      <h1 className={styles.artistName}>Luke DePolo</h1>
      <StudioWallLoader />
    </main>
  );
}
