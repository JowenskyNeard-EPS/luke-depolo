"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { SceneErrorBoundary } from "./SceneErrorBoundary";
import { StudioWallFallback } from "./StudioWallFallback";
import { isWebglSupported } from "./webglSupport";

const StudioWall = dynamic(() => import("./StudioWall").then((module) => module.StudioWall), {
  ssr: false,
  loading: () => null,
});

const subscribeToNothing = () => () => {};

// Loads the 3D studio only where WebGL works. Elsewhere, and if the scene fails, shows the plain list.
export function StudioWallLoader() {
  // null on the server: support is unknown until the browser runs.
  const hasWebgl = useSyncExternalStore(subscribeToNothing, isWebglSupported, () => null);
  if (hasWebgl === null) return null;
  if (!hasWebgl) return <StudioWallFallback />;
  return (
    <SceneErrorBoundary fallback={<StudioWallFallback />}>
      <StudioWall />
    </SceneErrorBoundary>
  );
}
