import type { Metadata } from "next";
import { OpeningSceneLoader } from "@/components/scene/OpeningSceneLoader";

// Spike for the opening scene. Measures fps before the real build. Remove after the spike.
export const metadata: Metadata = {
  title: "Spike: opening scene",
  robots: { index: false, follow: false },
};

export default function SpikePage() {
  return (
    <main>
      <h1 className="visually-hidden">Opening scene spike</h1>
      <OpeningSceneLoader />
    </main>
  );
}
