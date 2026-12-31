"use client";

import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { tokens } from "@/styles/tokens";
import wallStyles from "../studio/StudioWall.module.css";
import walkStyles from "../walk/GalleryWalk.module.css";
import type { WalkInput } from "../walk/GalleryWalk";
import { WalkGuide } from "../walk/WalkGuide";
import { DoorCue } from "./DoorCue";
import {
  canStand,
  EYE_HEIGHT,
  facingYaw,
  LAST_STOP,
  routeBetween,
  standPoint,
  STILL_CAMERA,
  storefrontPaintings,
  type Point,
} from "./storefrontLayout";
import { StorefrontModel } from "./StorefrontModel";
import { StorefrontPainting } from "./StorefrontPainting";
import { AUTO_WALK_SPEED, StorefrontRig, type WalkRoute } from "./StorefrontRig";
import styles from "./StorefrontWalk.module.css";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const WALKING_KEYS = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
const NEAR_ENOUGH_TO_OPEN = 1.5;
const START: Point = [STILL_CAMERA.position[0], STILL_CAMERA.position[2]];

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

function PaintingReadySignal({ slug, onReady }: { slug: string; onReady: (slug: string) => void }) {
  useEffect(() => onReady(slug), [slug, onReady]);
  return null;
}

type StorefrontWalkProps = {
  input: WalkInput;
  onReady?: () => void;
  onOpenWork: (slug: string) => void;
  isWorkOpen: boolean;
};

// Prototype: the site opens on a street at night, on Luke's storefront. The still (rendered in Blender) shows at
// once; the 3D street fades in behind it from the same camera, then you walk in through the open door.
export function StorefrontWalk({ input, onReady, onOpenWork, isWorkOpen }: StorefrontWalkProps) {
  const isMotionAllowed = !usePrefersReducedMotion();
  const route = useRef<WalkRoute>({ points: [], speed: AUTO_WALK_SPEED, yaw: null });
  const position = useRef<Point>(START);
  const lastInputTime = useRef(0);
  const [currentStop, setCurrentStop] = useState(0);

  const [isGuideOpen, setIsGuideOpen] = useState(true);
  const closeGuide = useCallback(() => setIsGuideOpen(false), []);
  const openGuide = useCallback(() => setIsGuideOpen(true), []);
  useEffect(() => {
    if (!isGuideOpen) return;
    function handleFirstStep(event: KeyboardEvent) {
      if (WALKING_KEYS.has(event.code)) setIsGuideOpen(false);
    }
    window.addEventListener("keydown", handleFirstStep);
    return () => window.removeEventListener("keydown", handleFirstStep);
  }, [isGuideOpen]);

  // The street is on screen: the still fades out and the paintings start loading in the background.
  const [isStreetShown, setIsStreetShown] = useState(false);
  const showStreet = useCallback(() => {
    setIsStreetShown(true);
    onReady?.();
  }, [onReady]);
  const [readyPaintings, setReadyPaintings] = useState<ReadonlySet<string>>(new Set());
  const markPaintingReady = useCallback(
    (slug: string) => setReadyPaintings((ready) => (ready.has(slug) ? ready : new Set(ready).add(slug))),
    [],
  );
  // The doorway opens to you once every painting is on the wall, so the gallery is never half hung.
  const isEntryOpen = readyPaintings.size === storefrontPaintings.length;

  const walkTo = useCallback((target: Point, yaw: number | null) => {
    route.current = { points: routeBetween(position.current, target), speed: AUTO_WALK_SPEED, yaw };
    lastInputTime.current = performance.now();
  }, []);

  const goToStop = useCallback(
    (stop: number) => {
      const clamped = Math.max(0, Math.min(LAST_STOP, stop));
      walkTo(standPoint(clamped), facingYaw(clamped));
    },
    [walkTo],
  );

  function handlePaintingSelect(index: number) {
    const [standX, standZ] = standPoint(index + 1);
    const [x, z] = position.current;
    if (input === "keys" || Math.hypot(standX - x, standZ - z) < NEAR_ENOUGH_TO_OPEN) {
      onOpenWork(storefrontPaintings[index].sceneWork.work.slug);
    } else {
      goToStop(index + 1);
    }
  }

  function handleFloorTap(event: ThreeEvent<MouseEvent>) {
    if (input !== "tap" || event.delta > 6) return;
    const target: Point = [event.point.x, event.point.z];
    if (canStand(target[0], target[1], true)) walkTo(target, null);
  }

  const currentWork = currentStop > 0 ? storefrontPaintings[currentStop - 1].sceneWork.work : null;
  const isOnStreet = currentStop === 0; // stop 0 is only ever the street

  return (
    <div className={wallStyles.stage}>
      <Canvas
        className={input === "tap" ? walkStyles.canvas : walkStyles.canvasKeys}
        camera={{ fov: 31, near: 0.05, far: 80, position: [START[0], EYE_HEIGHT, START[1]] }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={[tokens.color.dark.background.hex]} />
        <StorefrontRig
          routeRef={route}
          positionRef={position}
          lastInputTimeRef={lastInputTime}
          isMotionAllowed={isMotionAllowed}
          isWorkOpen={isWorkOpen}
          isEntryOpen={isEntryOpen}
          isDriftAllowed={!isWorkOpen && currentStop > 0}
          isDragToLookOn={input === "tap"}
          onStopChange={setCurrentStop}
        />
        <Suspense fallback={null}>
          <StorefrontModel />
          {/* An invisible floor to tap on (tablets and phones), street and gallery alike. */}
          <mesh position={[0, 0.25, -4]} rotation={[-Math.PI / 2, 0, 0]} onClick={handleFloorTap}>
            <planeGeometry args={[14, 36]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <DoorCue isVisible={isEntryOpen && isOnStreet} isMotionAllowed={isMotionAllowed} />
          {isStreetShown &&
            storefrontPaintings.map((painting, index) => (
              <Suspense key={painting.slug} fallback={null}>
                <StorefrontPainting painting={painting} onSelect={() => handlePaintingSelect(index)} />
                <PaintingReadySignal slug={painting.slug} onReady={markPaintingReady} />
              </Suspense>
            ))}
          <ReadySignal onReady={showStreet} />
        </Suspense>
      </Canvas>

      {/* The still from Blender, shown at once and faded out once the 3D street is drawn behind it. */}
      <div className={styles.still} data-hidden={isStreetShown} aria-hidden="true" />

      <WalkGuide input={input} isOpen={isGuideOpen} onClose={closeGuide} onOpen={openGuide} />

      <nav className={`${wallStyles.controls} ${walkStyles.controls}`} aria-label="Walk through the gallery">
        <button type="button" onClick={() => goToStop(currentStop - 1)} disabled={currentStop === 0}>
          ← <span className="visually-hidden">Previous</span>
        </button>
        <p className={wallStyles.caption} aria-live="polite">
          <span className={wallStyles.counter}>
            {String(currentStop).padStart(2, "0")} / {String(LAST_STOP).padStart(2, "0")}
          </span>
          {currentWork ? (
            <button type="button" className={wallStyles.titleButton} onClick={() => onOpenWork(currentWork.slug)}>
              {currentWork.title}
              <span className="visually-hidden">, show details</span>
            </button>
          ) : (
            <span>{isEntryOpen ? "The door is open" : "Hanging the paintings"}</span>
          )}
        </p>
        <button type="button" onClick={() => goToStop(currentStop + 1)} disabled={currentStop === LAST_STOP}>
          → <span className="visually-hidden">Next</span>
        </button>
      </nav>
    </div>
  );
}
