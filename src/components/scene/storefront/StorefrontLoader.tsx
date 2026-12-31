"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { WorkBrowser } from "@/components/organisms/WorkDetail/WorkBrowser";
import { WorkModal } from "@/components/organisms/WorkDetail/WorkModal";
import { findWork } from "@/content/archive";
import type { Work } from "@/content/works";
import { SceneErrorBoundary } from "./SceneErrorBoundary";
import { StorefrontFallback } from "./StorefrontFallback";
import { STOREFRONT_WORKS } from "./storefrontLayout";
import { StorefrontStill } from "./StorefrontStill";
import { isWebglSupported } from "./webglSupport";

// The 3D street and gallery load after the first paint, behind the still.
const StorefrontWalk = dynamic(() => import("./StorefrontWalk").then((module) => module.StorefrontWalk), {
  ssr: false,
  loading: () => null,
});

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
const HEADING_ID = "storefront-work-title";

// The works the detail view moves through: the paintings on show, plus the opened work if it is not one of them.
function worksWith(slug: string, onShow: Work[]) {
  const opened = findWork(slug);
  if (!opened || onShow.some((work) => work.slug === slug)) return onShow;
  return [opened, ...onShow];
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

  const detail = openSlug && (
    <WorkModal headingId={HEADING_ID} onClose={closeWork}>
      <WorkBrowser
        initialSlug={openSlug}
        headingId={HEADING_ID}
        works={worksWith(openSlug, STOREFRONT_WORKS)}
        syncAddress={false}
      />
    </WorkModal>
  );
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
