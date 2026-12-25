import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WorkBrowser } from "@/components/organisms/WorkDetail/WorkBrowser";
import { WorkModal } from "@/components/organisms/WorkDetail/WorkModal";
import { findWork } from "@/content/archive";
import { works } from "@/content/works";

const HEADING_ID = "work-detail-title";

export function generateStaticParams() {
  return works.map((work) => ({ slug: work.slug }));
}

type WorkModalPageProps = { params: Promise<{ slug: string }> };

// Reads the slug inside Suspense, so opening a work stays instant.
async function WorkModalContent({ params }: WorkModalPageProps) {
  const work = findWork((await params).slug);
  if (!work) notFound();
  return <WorkBrowser initialSlug={work.slug} headingId={HEADING_ID} />;
}

// Opened from the grid: the same detail view, as a dialog over the archive.
export default function WorkModalPage({ params }: WorkModalPageProps) {
  return (
    <WorkModal headingId={HEADING_ID}>
      <Suspense fallback={null}>
        <WorkModalContent params={params} />
      </Suspense>
    </WorkModal>
  );
}
