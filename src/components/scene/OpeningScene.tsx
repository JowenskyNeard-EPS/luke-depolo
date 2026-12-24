"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useSyncExternalStore } from "react";
import { tokens } from "@/styles/tokens";
import { FloatingFrame } from "./FloatingFrame";
import { FpsMeter } from "./FpsMeter";
import { LukeFigure } from "./LukeFigure";
import { sceneWorks } from "./sceneWorks";
import styles from "./OpeningScene.module.css";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}

// Frames sit on a loose ring around Luke, mostly to the sides and behind him.
function framePosition(index: number, total: number): [number, number, number] {
  const angle = (index / total) * Math.PI * 2;
  const radius = 3.4 + (index % 3) * 0.7;
  const height = ((index * 7) % 5) * 0.55 - 1.1;
  return [Math.sin(angle) * radius, height, Math.cos(angle) * radius * 0.6 - 1.5];
}

export function OpeningScene() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isMotionAllowed = !prefersReducedMotion;

  return (
    <div className={styles.stage}>
      <Canvas
        className={styles.canvas}
        camera={{ position: [0, 0.3, 7], fov: 40 }}
        dpr={[1, 1.5]}
        frameloop={isMotionAllowed ? "always" : "demand"}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[tokens.color.dark.background.hex]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[2, 4, 5]} intensity={1.4} />
        <Suspense fallback={null}>
          {sceneWorks.map((sceneWork, index) => (
            <FloatingFrame
              key={sceneWork.work.slug}
              sceneWork={sceneWork}
              position={framePosition(index, sceneWorks.length)}
              driftOffset={index * 1.7}
              isMotionAllowed={isMotionAllowed}
            />
          ))}
          <LukeFigure isMotionAllowed={isMotionAllowed} />
        </Suspense>
      </Canvas>
      <FpsMeter />
    </div>
  );
}
