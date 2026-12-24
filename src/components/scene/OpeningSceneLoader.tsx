"use client";

import dynamic from "next/dynamic";

// The 3D scene loads in its own chunk, after the page has painted.
export const OpeningSceneLoader = dynamic(
  () => import("./OpeningScene").then((module) => module.OpeningScene),
  { ssr: false, loading: () => null },
);
