"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { SceneErrorBoundary } from "./SceneErrorBoundary";
import { StorefrontStill } from "./StorefrontStill";
import { isWebglSupported } from "./webglSupport";

// The 3D street and gallery load after the first paint, behind the still.
const StorefrontWalk = dynamic(() => import("./StorefrontWalk").then((module) => module.StorefrontWalk), {
  ssr: false,
  loading: () => null,
});

// The grid (no WebGL) and the detail view are loaded only when needed. Both bring in the works data, which would
// otherwise be the largest part of the home page's first download and slow the first paint on phones.
const StorefrontFallback = dynamic(() => import("./StorefrontFallback").then((module) => module.StorefrontFallback), {
  ssr: false,
  loading: () => null,
});
const StorefrontWorkDetail = dynamic(
  () => import("./StorefrontWorkDetail").then((module) => module.StorefrontWorkDetail),
  { ssr: false, loading: () => null },
);

// Desktops walk with the keys; phones and tablets tap the floor and use the arrows.
const TOUCH_QUERY = "(pointer: coarse)";
function readIsTouch() {
  return window.matchMedia(TOUCH_QUERY).matches;
}

const subscribeToNothing = () => () => {};
const START_EVENTS = ["pointerdown", "keydown", "touchstart", "wheel"] as const;
const IDLE_TIMEOUT_MS = 3000;

// The still is the first thing on screen, so it gets the browser to itself: the 3D scene starts once the page has
// loaded and the browser is idle, or at once on the visitor's first tap, click, key or scroll.
function useStartWhenIdle() {
  const [isStarted, setIsStarted] = useState(false);
  useEffect(() => {
    if (isStarted) return;
    const start = () => setIsStarted(true);
    let cancelIdle = () => {};
    function waitForIdle() {
      if (typeof window.requestIdleCallback === "function") {
        const handle = window.requestIdleCallback(start, { timeout: IDLE_TIMEOUT_MS });
        cancelIdle = () => window.cancelIdleCallback(handle);
      } else {
        const handle = window.setTimeout(start, 1); // Safari has no requestIdleCallback
        cancelIdle = () => window.clearTimeout(handle);
      }
    }
    if (document.readyState === "complete") waitForIdle();
    else window.addEventListener("load", waitForIdle, { once: true });
    START_EVENTS.forEach((type) => window.addEventListener(type, start, { once: true, passive: true }));
    return () => {
      window.removeEventListener("load", waitForIdle);
      START_EVENTS.forEach((type) => window.removeEventListener(type, start));
      cancelIdle();
    };
  }, [isStarted]);
  return isStarted;
}

// The home page: the still at once, then the 3D storefront where WebGL works.
// Without WebGL, or if the scene fails, the paintings show as a plain grid.
// Selecting a painting, in the gallery or in the grid, opens the same detail view as the archive.
export function StorefrontLoader() {
  const isTouch = useSyncExternalStore(subscribeToNothing, readIsTouch, () => false);
  // null on the server: support is unknown until the browser runs.
  const hasWebgl = useSyncExternalStore(subscribeToNothing, isWebglSupported, () => null);
  const isSceneStarted = useStartWhenIdle();
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [hasSceneFailed, setHasSceneFailed] = useState(false);
  const markSceneReady = useCallback(() => setIsSceneReady(true), []);
  const markSceneFailed = useCallback(() => setHasSceneFailed(true), []);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const closeWork = useCallback(() => setOpenSlug(null), []);

  const detail = openSlug && <StorefrontWorkDetail slug={openSlug} onClose={closeWork} />;
  const fallback = <StorefrontFallback onOpenWork={setOpenSlug} />;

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
      {hasWebgl && isSceneStarted && (
        <SceneErrorBoundary fallback={fallback} onError={markSceneFailed}>
          <StorefrontWalk
            input={isTouch ? "tap" : "keys"}
            onReady={markSceneReady}
            onOpenWork={setOpenSlug}
            isWorkOpen={openSlug !== null}
          />
        </SceneErrorBoundary>
      )}
      <StorefrontStill isHidden={isSceneReady || hasSceneFailed} />
      {detail}
    </>
  );
}
