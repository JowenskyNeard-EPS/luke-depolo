import Link from "next/link";
import { StorefrontLoader } from "@/components/scene/storefront/StorefrontLoader";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main>
      <h1 className={styles.artistName}>Luke DePolo</h1>
      <nav aria-label="Site">
        {/* No prefetch: loading the works page while the storefront loads slowed the home page on phones. */}
        <Link href="/works" prefetch={false} className={styles.archiveLink}>
          Archive
        </Link>
      </nav>
      <StorefrontLoader />
    </main>
  );
}
