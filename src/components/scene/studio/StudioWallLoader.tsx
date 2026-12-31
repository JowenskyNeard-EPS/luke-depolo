"use client";

import dynamic from "next/dynamic";
import { WorkBrowser } from "@/components/organisms/WorkDetail/WorkBrowser";
import { WorkModal } from "@/components/organisms/WorkDetail/WorkModal";
import { findWork } from "@/content/archive";
import type { Work } from "@/content/works";
import { WALK_WORKS } from "../walk/walkWorks";
import { STOREFRONT_WORKS } from "../storefront/storefrontLayout";
import { sceneWorks } from "../sceneWorks";
import { useCallback, useState, useSyncExternalStore } from "react";
import { SceneErrorBoundary } from "./SceneErrorBoundary";
import { StudioPoster } from "./StudioPoster";
import { StudioWallFallback } from "./StudioWallFallback";
import { isWebglSupported } from "./webglSupport";

const StudioWall = dynamic(() => import("./StudioWall").then((module) => module.StudioWall), {
  ssr: false,
  loading: () => null,
});

// Walk prototype: first person on desktop and tablet. Phones keep the wall with arrows.
const GalleryWalk = dynamic(() => import("../walk/GalleryWalk").then((module) => module.GalleryWalk), {
  ssr: false,
  loading: () => null,
});

// Storefront prototype: the street at night, then walk into the gallery. Phones walk in with taps and arrows.
const StorefrontWalk = dynamic(() => import("../storefront/StorefrontWalk").then((module) => module.StorefrontWalk), {
  ssr: false,
  loading: () => null,
});

const PHONE_QUERY = "(pointer: coarse) and (max-width: 40rem)";
const TOUCH_QUERY = "(pointer: coarse)";
type Device = "phone" | "tablet" | "desktop";
function readDevice(): Device {
  if (window.matchMedia(PHONE_QUERY).matches) return "phone";
  return window.matchMedia(TOUCH_QUERY).matches ? "tablet" : "desktop";
}

const subscribeToNothing = () => () => {};
const WALL_WORKS = sceneWorks.map(({ work }) => work);
const HEADING_ID = "wall-work-title";

// The works the detail view moves through: the paintings on show, plus the opened work if it is not one of them.
function worksWith(slug: string, onShow: Work[]) {
  const opened = findWork(slug);
  if (!opened || onShow.some((work) => work.slug === slug)) return onShow;
  return [opened, ...onShow];
}

// Shows the poster at once, then loads the 3D studio where WebGL works.
// Without WebGL, or if the scene fails, shows the paintings as a plain grid.
// Selecting a painting, on the wall or in the grid, opens the same detail view as the archive.
type StudioWallLoaderProps = { experience?: "wall" | "walk" | "storefront" };

export function StudioWallLoader({ experience = "wall" }: StudioWallLoaderProps) {
  const device = useSyncExternalStore(subscribeToNothing, readDevice, () => "desktop" as Device);
  const isWalking = experience === "walk" && device !== "phone";
  const isStorefront = experience === "storefront";
  // null on the server: support is unknown until the browser runs.
  const hasWebgl = useSyncExternalStore(subscribeToNothing, isWebglSupported, () => null);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [hasSceneFailed, setHasSceneFailed] = useState(false);
  const markSceneReady = useCallback(() => setIsSceneReady(true), []);
  const markSceneFailed = useCallback(() => setHasSceneFailed(true), []);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const closeWork = useCallback(() => setOpenSlug(null), []);

  const detail = openSlug && (
    <WorkModal headingId={HEADING_ID} onClose={closeWork}>
      <WorkBrowser
        initialSlug={openSlug}
        headingId={HEADING_ID}
        works={worksWith(openSlug, isStorefront ? STOREFRONT_WORKS : isWalking ? WALK_WORKS : WALL_WORKS)}
        syncAddress={false}
      />
    </WorkModal>
  );
  const fallback = <StudioWallFallback onOpenWork={setOpenSlug} />;

  if (hasWebgl === false) {
    return (
      <>
        {fallback}
        {detail}
      </>
    );
  }

  return (
    <>
      {hasWebgl && (
        <SceneErrorBoundary fallback={fallback} onError={markSceneFailed}>
          {isStorefront ? (
            <StorefrontWalk
              input={device === "desktop" ? "keys" : "tap"}
              onReady={markSceneReady}
              onOpenWork={setOpenSlug}
              isWorkOpen={openSlug !== null}
            />
          ) : isWalking ? (
            <GalleryWalk
              input={device === "tablet" ? "tap" : "keys"}
              onReady={markSceneReady}
              onOpenWork={setOpenSlug}
              isWorkOpen={openSlug !== null}
            />
          ) : (
            <StudioWall onReady={markSceneReady} onOpenWork={setOpenSlug} isWorkOpen={openSlug !== null} />
          )}
        </SceneErrorBoundary>
      )}
      {/* The walk opens straight into the dark room, with no poster of Luke first. */}
      {!isWalking && !isStorefront && <StudioPoster isHidden={isSceneReady || hasSceneFailed} />}
      {detail}
    </>
  );
}
