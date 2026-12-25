"use client";

import dynamic from "next/dynamic";

export const StudioWallLoader = dynamic(
  () => import("./StudioWall").then((module) => module.StudioWall),
  { ssr: false, loading: () => null },
);
