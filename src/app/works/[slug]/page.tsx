import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WorkBrowser } from "@/components/organisms/WorkDetail/WorkBrowser";
import { findWork, workTitle } from "@/content/archive";
import { works } from "@/content/works";
import styles from "./page.module.css";

const HEADING_ID = "work-detail-title";

export function generateStaticParams() {
  return works.map((work) => ({ slug: work.slug }));
}

type WorkPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: WorkPageProps): Promise<Metadata> {
  const work = findWork((await params).slug);
  if (!work) return {};
  return { title: `${workTitle(work)} | Luke DePolo`, description: work.alt };
}

// Reads the slug inside Suspense, so navigation stays instant.
async function WorkContent({ params }: WorkPageProps) {
  const work = findWork((await params).slug);
  if (!work) notFound();
  return <WorkBrowser initialSlug={work.slug} headingId={HEADING_ID} />;
}

// A direct link to a work: the full page, with the same detail view.
export default function WorkPage({ params }: WorkPageProps) {
  return (
    <main>
      <header className={styles.header}>
        <Link href="/" className={styles.name}>
          Luke DePolo
        </Link>
        <Link href="/works" className={styles.close}>
          Close
        </Link>
      </header>
      <h1 className="visually-hidden">Luke DePolo</h1>
      <Suspense fallback={null}>
        <WorkContent params={params} />
      </Suspense>
    </main>
  );
}
