"use client";

import dynamic from "next/dynamic";

export const StudioPrototypeLoader = dynamic(
  () => import("./StudioPrototype").then((module) => module.StudioPrototype),
  { ssr: false, loading: () => null },
);
