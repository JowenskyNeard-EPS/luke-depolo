"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { tokens } from "@/styles/tokens";
import { FpsMeter } from "../FpsMeter";
import { LukeFigure } from "../LukeFigure";
import { sceneWorks } from "../sceneWorks";
import { CameraRig } from "./CameraRig";
import { HangingPainting } from "./HangingPainting";
import { StudioRoom } from "./StudioRoom";
import { paintingXPositions, stopXPositions } from "./studioLayout";
import styles from "./StudioWall.module.css";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const WHEEL_STEP_DELAY_MS = 650;
const SWIPE_MINIMUM_PIXELS = 40;

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED_MOTION_QUERY);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}

const lastStop = stopXPositions.length - 1;

type StudioWallProps = {
  onReady?: () => void;
  onOpenWork: (slug: string) => void;
  isWorkOpen: boolean;
};

const DRIFT_START_DELAY_MS = 4000; // let the visitor take in Luke before the walk starts
const INPUT_EVENTS = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

// Runs once everything inside Suspense has loaded, on the next frame.
function ReadySignal({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    const frame = requestAnimationFrame(() => onReady?.());
    return () => cancelAnimationFrame(frame);
  }, [onReady]);
  return null;
}

export function StudioWall({ onReady, onOpenWork, isWorkOpen }: StudioWallProps) {
  const isMotionAllowed = !usePrefersReducedMotion();
  const [currentStop, setCurrentStop] = useState(0);
  const lastWheelStep = useRef(0);
  const swipeStartX = useRef<number | null>(null);
  // Any input pauses the drift. Set ahead at first, so the drift starts a few seconds after load.
  const lastInputTime = useRef(0);

  useEffect(() => {
    lastInputTime.current = performance.now() + DRIFT_START_DELAY_MS;
    const noteInput = () => (lastInputTime.current = performance.now());
    INPUT_EVENTS.forEach((type) => window.addEventListener(type, noteInput, { passive: true }));
    return () => INPUT_EVENTS.forEach((type) => window.removeEventListener(type, noteInput));
  }, []);
  // Add ?fps to the address to see the frame rate meter.
  const [isFpsMeterShown] = useState(() => new URLSearchParams(window.location.search).has("fps"));

  const goToStop = useCallback((stop: number) => {
    setCurrentStop(Math.max(0, Math.min(lastStop, stop)));
  }, []);

  useEffect(() => {
    if (isWorkOpen) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") goToStop(currentStop + 1);
      if (event.key === "ArrowLeft") goToStop(currentStop - 1);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [currentStop, goToStop, isWorkOpen]);

  // Clicking the painting in front of you opens its details; clicking another walks to it.
  function handlePaintingSelect(index: number) {
    if (index + 1 === currentStop) onOpenWork(sceneWorks[index].work.slug);
    else goToStop(index + 1);
  }

  function handleWheel(event: React.WheelEvent) {
    if (isWorkOpen) return;
    const now = performance.now();
    const movement = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(movement) < 4 || now - lastWheelStep.current < WHEEL_STEP_DELAY_MS) return;
    lastWheelStep.current = now;
    goToStop(currentStop + (movement > 0 ? 1 : -1));
  }

  function handleTouchStart(event: React.TouchEvent) {
    swipeStartX.current = event.touches[0].clientX;
  }

  function handleTouchEnd(event: React.TouchEvent) {
    if (swipeStartX.current === null) return;
    const distance = event.changedTouches[0].clientX - swipeStartX.current;
    if (Math.abs(distance) > SWIPE_MINIMUM_PIXELS) goToStop(currentStop + (distance < 0 ? 1 : -1));
    swipeStartX.current = null;
  }

  const currentWork = currentStop > 0 ? sceneWorks[currentStop - 1].work : null;

  return (
    <div className={styles.stage} onWheel={handleWheel} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <Canvas
        className={styles.canvas}
        camera={{ position: [0, 0.3, 6], fov: 40 }}
        dpr={[1, 1.5]}
        frameloop={isMotionAllowed && !isWorkOpen ? "always" : "demand"}
      >
        <color attach="background" args={[tokens.color.dark.background.hex]} />
        <ambientLight intensity={0.35} />
        <spotLight
          position={[0.4, 4.5, 3]}
          angle={0.45}
          penumbra={1}
          intensity={28}
          decay={2}
          distance={12}
          color={tokens.color.dark["scene-light"].hex}
        />
        <CameraRig
          targetX={stopXPositions[currentStop]}
          isMotionAllowed={isMotionAllowed}
          isDriftAllowed={isMotionAllowed && !isWorkOpen}
          lastInputTime={lastInputTime}
          onDriftStop={setCurrentStop}
        />
        <Suspense fallback={null}>
          <StudioRoom />
          {sceneWorks.map((sceneWork, index) => (
            <HangingPainting
              key={sceneWork.work.slug}
              sceneWork={sceneWork}
              x={paintingXPositions[index]}
              swayOffset={index * 1.3}
              isMotionAllowed={isMotionAllowed}
              onSelect={() => handlePaintingSelect(index)}
            />
          ))}
          <LukeFigure isMotionAllowed={isMotionAllowed} />
          <ReadySignal onReady={onReady} />
        </Suspense>
      </Canvas>

      <nav className={styles.controls} aria-label="Walk along the wall">
        <button type="button" onClick={() => goToStop(currentStop - 1)} disabled={currentStop === 0}>
          ← <span className="visually-hidden">Previous</span>
        </button>
        <p className={styles.caption} aria-live="polite">
          <span className={styles.counter}>
            {String(currentStop).padStart(2, "0")} / {String(lastStop).padStart(2, "0")}
          </span>
          {currentWork ? (
            <button type="button" className={styles.titleButton} onClick={() => onOpenWork(currentWork.slug)}>
              {currentWork.title}
              <span className="visually-hidden">, show details</span>
            </button>
          ) : (
            <span>The studio</span>
          )}
        </p>
        <button type="button" onClick={() => goToStop(currentStop + 1)} disabled={currentStop === lastStop}>
          → <span className="visually-hidden">Next</span>
        </button>
      </nav>
      {isFpsMeterShown && <FpsMeter />}
    </div>
  );
}
