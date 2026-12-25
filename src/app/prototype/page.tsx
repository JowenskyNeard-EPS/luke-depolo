import type { Metadata } from "next";
import { StudioPrototypeLoader } from "@/components/scene/studio/StudioPrototypeLoader";

// Prototype: walk along Luke's studio wall. Not for launch.
export const metadata: Metadata = {
  title: "Prototype: studio wall",
  robots: { index: false, follow: false },
};

export default function PrototypePage() {
  return (
    <main>
      <h1 className="visually-hidden">Studio wall prototype</h1>
      <StudioPrototypeLoader />
    </main>
  );
}
