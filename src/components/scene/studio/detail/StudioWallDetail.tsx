"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { tokens } from "@/styles/tokens";
import { LukeFigure } from "../../LukeFigure";
import { sceneWorks } from "../../sceneWorks";
import { CameraRig } from "../CameraRig";
import { HangingPainting, type ScreenRect } from "../HangingPainting";
import { StudioRoom } from "../StudioRoom";
import { paintingXPositions, stopXPositions } from "../studioLayout";
import styles from "./StudioWallDetail.module.css";

// Prototype copy of StudioWall with: focus on the centre painting, select to open, smoother wheel,
// and a caption that slides through a mask. The home page keeps using StudioWall.

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const WHEEL_STEP_DISTANCE = 140; // pixels of wheel travel per stop
const WHEEL_IDLE_RESET_MS = 160;
const SWIPE_MINIMUM_PIXELS = 40;
const lastStop = stopXPositions.length - 1;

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

function ReadySignal({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    const frame = requestAnimationFrame(() => onReady?.());
    return () => cancelAnimationFrame(frame);
  }, [onReady]);
  return null;
}

type StudioWallDetailProps = {
  initialStop: number;
  isDetailOpen: boolean;
  onOpen: (slug: string, screenRect: ScreenRect | null) => void;
  onReady?: () => void;
};

export function StudioWallDetail({ initialStop, isDetailOpen, onOpen, onReady }: StudioWallDetailProps) {
  const isMotionAllowed = !usePrefersReducedMotion();
  const [currentStop, setCurrentStop] = useState(initialStop);
  const wheelTravel = useRef(0);
  const wheelIdleTimer = useRef(0);
  const swipeStartX = useRef<number | null>(null);

  const goToStop = useCallback((stop: number) => {
    setCurrentStop(Math.max(0, Math.min(lastStop, stop)));
  }, []);

  const currentSceneWork = currentStop > 0 ? sceneWorks[currentStop - 1] : null;

  useEffect(() => {
    if (isDetailOpen) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") goToStop(currentStop + 1);
      if (event.key === "ArrowLeft") goToStop(currentStop - 1);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [currentStop, goToStop, isDetailOpen]);

  useEffect(() => () => window.clearTimeout(wheelIdleTimer.current), []);

  // Wheel travel adds up; every WHEEL_STEP_DISTANCE moves one stop. A short pause starts a new count.
  function handleWheel(event: React.WheelEvent) {
    if (isDetailOpen) return;
    const movement = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    wheelTravel.current += movement;
    window.clearTimeout(wheelIdleTimer.current);
    wheelIdleTimer.current = window.setTimeout(() => (wheelTravel.current = 0), WHEEL_IDLE_RESET_MS);
    if (Math.abs(wheelTravel.current) < WHEEL_STEP_DISTANCE) return;
    goToStop(currentStop + Math.sign(wheelTravel.current));
    wheelTravel.current = 0;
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

  // Clicking the painting in front of you opens it; clicking another walks to it.
  function handlePaintingSelect(index: number, screenRect: ScreenRect) {
    if (index + 1 === currentStop) onOpen(sceneWorks[index].work.slug, screenRect);
    else goToStop(index + 1);
  }

  return (
    <div className={styles.stage} onWheel={handleWheel} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <Canvas
        className={styles.canvas}
        camera={{ position: [stopXPositions[initialStop], 0.3, 6], fov: 40 }}
        dpr={[1, 1.5]}
        frameloop={isMotionAllowed && !isDetailOpen ? "always" : "demand"}
      >
        <color attach="background" args={[tokens.color.dark.background.hex]} />
        <ambientLight intensity={0.35} />
        <CameraRig targetX={stopXPositions[currentStop]} isMotionAllowed={isMotionAllowed} />
        <Suspense fallback={null}>
          <StudioRoom />
          {sceneWorks.map((sceneWork, index) => (
            <HangingPainting
              key={sceneWork.work.slug}
              sceneWork={sceneWork}
              x={paintingXPositions[index]}
              swayOffset={index * 1.3}
              isMotionAllowed={isMotionAllowed}
              isFocusEnabled
              onSelect={(screenRect) => handlePaintingSelect(index, screenRect)}
            />
          ))}
          <LukeFigure isMotionAllowed={isMotionAllowed} />
          <ReadySignal onReady={onReady} />
        </Suspense>
      </Canvas>

      <nav className={styles.controls} aria-label="Walk along the wall">
        <button type="button" className={styles.arrow} onClick={() => goToStop(currentStop - 1)} disabled={currentStop === 0}>
          ← <span className="visually-hidden">Previous</span>
        </button>
        <div className={styles.caption} aria-live="polite">
          <span className={styles.counter}>
            {String(currentStop).padStart(2, "0")} / {String(lastStop).padStart(2, "0")}
          </span>
          <span className={styles.titleMask}>
            {/* The key restarts the slide each time the stop changes. */}
            <span key={currentStop} className={styles.titleRise}>
              {currentSceneWork ? (
                <button
                  type="button"
                  className={styles.titleButton}
                  onClick={() => onOpen(currentSceneWork.work.slug, null)}
                >
                  {currentSceneWork.work.title}
                  <span className="visually-hidden">, view painting</span>
                </button>
              ) : (
                "The studio"
              )}
            </span>
          </span>
        </div>
        <button
          type="button"
          className={styles.arrow}
          onClick={() => goToStop(currentStop + 1)}
          disabled={currentStop === lastStop}
        >
          → <span className="visually-hidden">Next</span>
        </button>
      </nav>
    </div>
  );
}
