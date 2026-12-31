"use client";

import { WorkBrowser } from "@/components/organisms/WorkDetail/WorkBrowser";
import { WorkModal } from "@/components/organisms/WorkDetail/WorkModal";
import { findWork } from "@/content/archive";
import type { Work } from "@/content/works";
import { STOREFRONT_WORKS } from "./storefrontLayout";

const HEADING_ID = "storefront-work-title";

// The works the detail view moves through: the paintings on show, plus the opened work if it is not one of them.
function worksWith(slug: string, onShow: Work[]) {
  const opened = findWork(slug);
  if (!opened || onShow.some((work) => work.slug === slug)) return onShow;
  return [opened, ...onShow];
}

type StorefrontWorkDetailProps = { slug: string; onClose: () => void };

// The detail view for a painting opened from the storefront: the same one as the archive. It is loaded only when a
// painting is opened, so the works data stays out of the home page's first download.
export function StorefrontWorkDetail({ slug, onClose }: StorefrontWorkDetailProps) {
  return (
    <WorkModal headingId={HEADING_ID} onClose={onClose}>
      <WorkBrowser
        initialSlug={slug}
        headingId={HEADING_ID}
        works={worksWith(slug, STOREFRONT_WORKS)}
        syncAddress={false}
      />
    </WorkModal>
  );
}
