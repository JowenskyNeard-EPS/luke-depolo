"use client";

import dynamic from "next/dynamic";
import { useCallback, useState, useSyncExternalStore } from "react";
import { sceneWorks } from "../../sceneWorks";
import type { ScreenRect } from "../HangingPainting";
import { SceneErrorBoundary } from "../SceneErrorBoundary";
import { StudioPoster } from "../StudioPoster";
import { StudioWallFallback } from "../StudioWallFallback";
import { isWebglSupported } from "../webglSupport";
import { PaintingDetail } from "./PaintingDetail";

const StudioWallDetail = dynamic(() => import("./StudioWallDetail").then((module) => module.StudioWallDetail), {
  ssr: false,
  loading: () => null,
});

const subscribeToNothing = () => () => {};
const readWorkParam = () => new URLSearchParams(window.location.search).get("work");

type Selection = { slug: string; screenRect: ScreenRect | null };

// Keeps ?work=<slug> in the address, so an open painting can be shared.
function writeWorkParam(slug: string | null) {
  const url = new URL(window.location.href);
  if (slug) url.searchParams.set("work", slug);
  else url.searchParams.delete("work");
  window.history.replaceState(null, "", url);
}

// Prototype loader: like StudioWallLoader, plus the painting detail view for both the 3D wall and the grid.
export function DetailPrototypeLoader() {
  const hasWebgl = useSyncExternalStore(subscribeToNothing, isWebglSupported, () => null);
  const workParam = useSyncExternalStore(subscribeToNothing, readWorkParam, () => null);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [hasSceneFailed, setHasSceneFailed] = useState(false);
  // undefined: nothing chosen yet, so follow ?work= in the address.
  const [selection, setSelection] = useState<Selection | null | undefined>(undefined);
  const markSceneReady = useCallback(() => setIsSceneReady(true), []);
  const markSceneFailed = useCallback(() => setHasSceneFailed(true), []);

  const linkedIndex = sceneWorks.findIndex(({ work }) => work.slug === workParam);
  const activeSelection =
    selection === undefined ? (linkedIndex >= 0 ? { slug: sceneWorks[linkedIndex].work.slug, screenRect: null } : null) : selection;
  const selectedWork = sceneWorks.find(({ work }) => work.slug === activeSelection?.slug)?.work ?? null;

  const openPainting = useCallback((slug: string, screenRect: ScreenRect | null) => {
    setSelection({ slug, screenRect });
    writeWorkParam(slug);
  }, []);

  const handleDetailClosed = useCallback(() => {
    setSelection(null);
    writeWorkParam(null);
  }, []);

  if (hasWebgl === null) return <StudioPoster isHidden={false} />;

  const detail = (
    <PaintingDetail work={selectedWork} originRect={activeSelection?.screenRect ?? null} onClosed={handleDetailClosed} />
  );
  const fallback = <StudioWallFallback onSelect={openPainting} />;

  if (!hasWebgl) {
    return (
      <>
        {fallback}
        {detail}
      </>
    );
  }

  return (
    <>
      <SceneErrorBoundary fallback={fallback} onError={markSceneFailed}>
        <StudioWallDetail
          initialStop={linkedIndex >= 0 ? linkedIndex + 1 : 0}
          isDetailOpen={selectedWork !== null}
          onOpen={openPainting}
          onReady={markSceneReady}
        />
      </SceneErrorBoundary>
      <StudioPoster isHidden={isSceneReady || hasSceneFailed} />
      {detail}
    </>
  );
}
