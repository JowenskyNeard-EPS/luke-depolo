"use client";

import dynamic from "next/dynamic";
import { WorkBrowser } from "@/components/organisms/WorkDetail/WorkBrowser";
import { WorkModal } from "@/components/organisms/WorkDetail/WorkModal";
import { findWork } from "@/content/archive";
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

const subscribeToNothing = () => () => {};
const WALL_WORKS = sceneWorks.map(({ work }) => work);
const HEADING_ID = "wall-work-title";

// The works the detail view moves through: the wall's paintings, plus the opened work if it is not one of them.
function wallWorksWith(slug: string) {
  const opened = findWork(slug);
  if (!opened || WALL_WORKS.some((work) => work.slug === slug)) return WALL_WORKS;
  return [opened, ...WALL_WORKS];
}

// Shows the poster at once, then loads the 3D studio where WebGL works.
// Without WebGL, or if the scene fails, shows the paintings as a plain grid.
// Selecting a painting, on the wall or in the grid, opens the same detail view as the archive.
export function StudioWallLoader() {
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
      <WorkBrowser initialSlug={openSlug} headingId={HEADING_ID} works={wallWorksWith(openSlug)} syncAddress={false} />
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
          <StudioWall
            onReady={markSceneReady}
            onOpenWork={setOpenSlug}
            isWorkOpen={openSlug !== null}
          />
        </SceneErrorBoundary>
      )}
      <StudioPoster isHidden={isSceneReady || hasSceneFailed} />
      {detail}
    </>
  );
}
