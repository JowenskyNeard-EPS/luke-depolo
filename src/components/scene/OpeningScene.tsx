"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import { tokens } from "@/styles/tokens";
import { FloatingFrame } from "./FloatingFrame";
import { FpsMeter } from "./FpsMeter";
import { LukeFigure } from "./LukeFigure";
import { CAMERA_HEIGHT, layoutForAspectRatio } from "./sceneLayout";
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

type SceneContentProps = { isMotionAllowed: boolean };

// Lives inside the Canvas, so it can read the screen size and move the camera.
function SceneContent({ isMotionAllowed }: SceneContentProps) {
  const camera = useThree((state) => state.camera);
  const aspectRatio = useThree((state) => state.size.width / state.size.height);
  const layout = layoutForAspectRatio(aspectRatio);

  useEffect(() => {
    camera.position.set(0, CAMERA_HEIGHT, layout.cameraDistance);
    camera.updateProjectionMatrix();
  }, [camera, layout.cameraDistance]);

  return (
    <>
      {layout.framePositions.map((position, index) => (
        <FloatingFrame
          key={sceneWorks[index].work.slug}
          sceneWork={sceneWorks[index]}
          position={position}
          cameraDistance={layout.cameraDistance}
          driftOffset={index * 1.7}
          isMotionAllowed={isMotionAllowed}
        />
      ))}
      <LukeFigure isMotionAllowed={isMotionAllowed} />
    </>
  );
}

export function OpeningScene() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isMotionAllowed = !prefersReducedMotion;

  return (
    <div className={styles.stage}>
      <Canvas
        className={styles.canvas}
        camera={{ position: [0, CAMERA_HEIGHT, 7], fov: 40 }}
        dpr={[1, 1.5]}
        frameloop={isMotionAllowed ? "always" : "demand"}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[tokens.color.dark.background.hex]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[2, 4, 5]} intensity={1.4} />
        <Suspense fallback={null}>
          <SceneContent isMotionAllowed={isMotionAllowed} />
        </Suspense>
      </Canvas>
      <FpsMeter />
    </div>
  );
}
