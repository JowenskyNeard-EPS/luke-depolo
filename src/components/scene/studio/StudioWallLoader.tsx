"use client";

import dynamic from "next/dynamic";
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

// Shows the poster at once, then loads the 3D studio where WebGL works.
// Without WebGL, or if the scene fails, shows the paintings as a plain grid.
export function StudioWallLoader() {
  // null on the server: support is unknown until the browser runs.
  const hasWebgl = useSyncExternalStore(subscribeToNothing, isWebglSupported, () => null);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [hasSceneFailed, setHasSceneFailed] = useState(false);
  const markSceneReady = useCallback(() => setIsSceneReady(true), []);
  const markSceneFailed = useCallback(() => setHasSceneFailed(true), []);

  if (hasWebgl === false) return <StudioWallFallback />;

  return (
    <>
      {hasWebgl && (
        <SceneErrorBoundary fallback={<StudioWallFallback />} onError={markSceneFailed}>
          <StudioWall onReady={markSceneReady} />
        </SceneErrorBoundary>
      )}
      <StudioPoster isHidden={isSceneReady || hasSceneFailed} />
    </>
  );
}
