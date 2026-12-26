"use client";

import { Canvas, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { tokens } from "@/styles/tokens";
import { HangingPainting } from "../studio/HangingPainting";
import { StudioRoom } from "../studio/StudioRoom";
import { BACK_WALL_Z, FLOOR_Y, WALL_END_X, WALL_START_X, WALL_Z } from "../studio/studioLayout";
import wallStyles from "../studio/StudioWall.module.css";
import { AUTO_WALK_SPEED, FirstPersonRig, type WalkRoute } from "./FirstPersonRig";
import { GalleryDoor } from "./GalleryDoor";
import { WalkGuide } from "./WalkGuide";
import { LukeScreen, SCREEN_CENTER_Y, SCREEN_WIDTH } from "./LukeScreen";
import styles from "./GalleryWalk.module.css";
import {
  bounds,
  EYE_HEIGHT,
  facingYaw,
  isInLukesRoom,
  LAST_STOP,
  LUKE_ROOM_X,
  routeBetween,
  standPoint,
  START_POSITION,
  type Point,
} from "./walkLayout";
import { mainWallXs, walkPaintings } from "./walkWorks";

const WALKING_KEYS = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const NEAR_ENOUGH_TO_OPEN = 1.5; // tablets: a tap on a painting this close opens it; farther away walks to it
const SCREEN = { x: LUKE_ROOM_X, y: SCREEN_CENTER_Y, width: SCREEN_WIDTH };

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

// Tells the walk that one painting has loaded and is on the wall.
function PaintingReadySignal({ slug, onReady }: { slug: string; onReady: (slug: string) => void }) {
  useEffect(() => onReady(slug), [slug, onReady]);
  return null;
}

function ReadySignal({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    const frame = requestAnimationFrame(() => onReady?.());
    return () => cancelAnimationFrame(frame);
  }, [onReady]);
  return null;
}

export type WalkInput = "keys" | "tap";

type GalleryWalkProps = {
  input: WalkInput;
  onReady?: () => void;
  onOpenWork: (slug: string) => void;
  isWorkOpen: boolean;
};

// Prototype: walk through Luke's gallery in first person (desktop and tablet).
// Desktop: WASD to walk, drag to look. Tablet: tap the floor or a painting to walk there.
// The arrows stay on every device and walk you from painting to painting.
export function GalleryWalk({ input, onReady, onOpenWork, isWorkOpen }: GalleryWalkProps) {
  const isMotionAllowed = !usePrefersReducedMotion();
  const route = useRef<WalkRoute>({
    points: [],
    speed: AUTO_WALK_SPEED,
    yaw: null,
  });
  const position = useRef<Point>(START_POSITION);
  const lastInputTime = useRef(0);
  const [currentStop, setCurrentStop] = useState(0);
  // How to walk the room: shown on arrival, closed by its button, Escape or the first step.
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

  // The gallery's paintings start loading only once Luke's room is on screen, in the background,
  // so they never slow down the first view.
  const [isLukesRoomShown, setIsLukesRoomShown] = useState(false);
  const showLukesRoom = useCallback(() => setIsLukesRoomShown(true), []);
  const [readyPaintings, setReadyPaintings] = useState<ReadonlySet<string>>(new Set());
  const markPaintingReady = useCallback(
    (slug: string) => setReadyPaintings((ready) => (ready.has(slug) ? ready : new Set(ready).add(slug))),
    [],
  );
  const arePaintingsReady = readyPaintings.size === walkPaintings.length;
  // The door is the gate: asked to open, it waits until every painting is on the wall,
  // so you never walk into a half-hung gallery.
  const [isDoorRequested, setIsDoorRequested] = useState(false);
  const openDoor = useCallback(() => setIsDoorRequested(true), []);
  const isDoorOpen = isDoorRequested && arePaintingsReady;
  const shouldLoadPaintings = isLukesRoomShown || isDoorRequested || currentStop > 0;

  const walkTo = useCallback((target: Point, yaw: number | null) => {
    const from = position.current;
    if (isInLukesRoom(from[0]) !== isInLukesRoom(target[0])) setIsDoorRequested(true);
    route.current = {
      points: routeBetween(from, target),
      speed: AUTO_WALK_SPEED,
      yaw,
    };
    lastInputTime.current = performance.now();
  }, []);

  const goToStop = useCallback(
    (stop: number) => {
      const clamped = Math.max(0, Math.min(LAST_STOP, stop));
      walkTo(standPoint(clamped), facingYaw(clamped));
    },
    [walkTo],
  );

  // The arrow keys walk you like a game (FirstPersonRig); the arrow buttons on screen still step from painting to painting.

  function handlePaintingSelect(index: number) {
    const [standX, standZ] = standPoint(index + 1);
    const [x, z] = position.current;
    if (input === "keys" || Math.hypot(standX - x, standZ - z) < NEAR_ENOUGH_TO_OPEN) {
      onOpenWork(walkPaintings[index].sceneWork.work.slug);
    } else {
      goToStop(index + 1);
    }
  }

  function handleFloorTap(event: ThreeEvent<MouseEvent>) {
    if (input !== "tap" || event.delta > 6) return;
    walkTo(
      [
        Math.min(bounds.maxX, Math.max(bounds.minX, event.point.x)),
        Math.min(bounds.maxZ, Math.max(bounds.minZ, event.point.z)),
      ],
      null,
    );
  }

  const currentWork = currentStop > 0 ? walkPaintings[currentStop - 1].sceneWork.work : null;
  const roomWidth = WALL_END_X - WALL_START_X;
  const roomDepth = BACK_WALL_Z - WALL_Z;

  return (
    <div className={wallStyles.stage}>
      <Canvas
        className={input === "tap" ? styles.canvas : styles.canvasKeys}
        camera={{
          fov: 60,
          near: 0.05,
          position: [START_POSITION[0], EYE_HEIGHT, START_POSITION[1]],
        }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={[tokens.color.dark.background.hex]} />
        <ambientLight intensity={0.35} />
        <FirstPersonRig
          routeRef={route}
          positionRef={position}
          lastInputTimeRef={lastInputTime}
          isMotionAllowed={isMotionAllowed}
          isWorkOpen={isWorkOpen}
          isDoorOpen={isDoorOpen}
          isDriftAllowed={!isWorkOpen && currentStop > 0}
          isDragToLookOn={input === "tap"}
          onDoorNeeded={openDoor}
          onStopChange={setCurrentStop}
        />
        <Suspense fallback={null}>
          <StudioRoom isClosed paintingXs={mainWallXs} screen={SCREEN} />
          <GalleryDoor isOpen={isDoorOpen} isMotionAllowed={isMotionAllowed} onOpen={() => goToStop(1)} />
          {/* An invisible floor to tap on (tablets). */}
          <mesh
            position={[(WALL_START_X + WALL_END_X) / 2, FLOOR_Y + 0.02, (WALL_Z + BACK_WALL_Z) / 2]}
            rotation={[-Math.PI / 2, 0, 0]}
            onClick={handleFloorTap}
          >
            <planeGeometry args={[roomWidth, roomDepth]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          {/* Each picture loads on its own, so the room shows at once and nothing waits for all 37 paintings. */}
          {shouldLoadPaintings &&
            walkPaintings.map(({ sceneWork, along, wall }, index) => (
              <Suspense key={sceneWork.work.slug} fallback={null}>
                <HangingPainting
                  sceneWork={sceneWork}
                  x={along}
                  wall={wall}
                  swayOffset={index * 1.3}
                  isMotionAllowed={isMotionAllowed}
                  onSelect={() => handlePaintingSelect(index)}
                />
                <PaintingReadySignal slug={sceneWork.work.slug} onReady={markPaintingReady} />
              </Suspense>
            ))}
          <Suspense fallback={null}>
            <LukeScreen />
            <ReadySignal onReady={showLukesRoom} />
          </Suspense>
          <ReadySignal onReady={onReady} />
        </Suspense>
      </Canvas>

      <WalkGuide input={input} isOpen={isGuideOpen} onClose={closeGuide} onOpen={openGuide} />

      <nav className={`${wallStyles.controls} ${styles.controls}`} aria-label="Walk along the wall">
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
            <span>The studio</span>
          )}
        </p>
        <button type="button" onClick={() => goToStop(currentStop + 1)} disabled={currentStop === LAST_STOP}>
          → <span className="visually-hidden">Next</span>
        </button>
      </nav>
    </div>
  );
}
