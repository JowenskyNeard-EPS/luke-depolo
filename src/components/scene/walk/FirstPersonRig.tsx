"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import { MathUtils } from "three";
import {
  bounds,
  doorway,
  EYE_HEIGHT,
  facingYaw,
  LAST_STOP,
  nearestStop,
  PARTITION_CLEARANCE,
  routeBetween,
  standPoint,
  type Point,
} from "./walkLayout";

const WALK_SPEED = 2.4; // world units per second with the keys
const RUN_SPEED = 4.2; // with Shift held
const ACCELERATION = 8; // how fast you get up to speed and slow down, so walking feels smooth, not robotic
export const AUTO_WALK_SPEED = 2.0; // arrows and taps
const DRIFT_SPEED = 0.6; // the slow walk when idle
const DRIFT_IDLE_MS = 8000; // long enough that stopping to look never feels like the room takes over
const DRIFT_DWELL_MS = 3500; // pause in front of each painting
const LOOK_SENSITIVITY = 0.0035; // radians per pixel dragged
const MAX_PITCH = 0.3;
const TURN_EASING = 3;
const DOOR_TRIGGER_DISTANCE = 3.2; // the door opens as you walk up to it, from either side
const DOOR_PULL = 4; // near the doorway, how strongly you are guided to its middle
const DOOR_BOOST = 1.6; // you pass through the doorway faster
const TURN_SPEED = 1.8; // radians per second with Q and E
// Like a game: the arrow keys and W/S walk forward and back, left and right (and Q/E) turn, A/D step sideways.
const MOVE_KEYS = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "KeyQ",
  "KeyE",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ShiftLeft",
  "ShiftRight",
]);

// The current walk: a list of points to go through, how fast, and which way to face on the way (null: keep looking where you look).
export type WalkRoute = { points: Point[]; speed: number; yaw: number | null };

type FirstPersonRigProps = {
  routeRef: RefObject<WalkRoute>;
  positionRef: RefObject<Point>;
  lastInputTimeRef: RefObject<number>;
  isMotionAllowed: boolean;
  isWorkOpen: boolean;
  isDoorOpen: boolean;
  isDriftAllowed: boolean;
  // Desktop walks and turns with the keys only. Tablets have no keys, so a drag turns the view there.
  isDragToLookOn: boolean;
  onDoorNeeded: () => void;
  onStopChange: (stop: number) => void;
};

// First-person camera, like a game: arrow keys or WASD to walk (Shift to run), left/right or Q/E to turn; drag on tablets all the way around, and routes for arrows, taps and the slow walk.
export function FirstPersonRig({
  routeRef,
  positionRef,
  lastInputTimeRef,
  isMotionAllowed,
  isWorkOpen,
  isDoorOpen,
  isDriftAllowed,
  isDragToLookOn,
  onDoorNeeded,
  onStopChange,
}: FirstPersonRigProps) {
  const canvas = useThree((state) => state.gl.domElement);
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const pressedKeysRef = useRef(new Set<string>());
  const reportedStopRef = useRef(-1);
  const driftRef = useRef({ direction: 1, restUntil: 0 });
  const velocityRef = useRef<Point>([0, 0]);

  // Tablets: drag to look around.
  useEffect(() => {
    if (!isDragToLookOn) return;
    let lastPointer: { x: number; y: number } | null = null;
    function handleDown(event: PointerEvent) {
      lastPointer = { x: event.clientX, y: event.clientY };
    }
    function handleMove(event: PointerEvent) {
      if (!lastPointer || isWorkOpen) return;
      yawRef.current -= (event.clientX - lastPointer.x) * LOOK_SENSITIVITY;
      pitchRef.current = MathUtils.clamp(
        pitchRef.current - (event.clientY - lastPointer.y) * LOOK_SENSITIVITY,
        -MAX_PITCH,
        MAX_PITCH,
      );
      lastPointer = { x: event.clientX, y: event.clientY };
      lastInputTimeRef.current = performance.now();
    }
    function handleUp() {
      lastPointer = null;
    }
    canvas.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      canvas.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [canvas, isDragToLookOn, isWorkOpen, lastInputTimeRef]);

  // WASD to walk. Walking yourself cancels any route.
  useEffect(() => {
    function handleDown(event: KeyboardEvent) {
      if (isWorkOpen || !MOVE_KEYS.has(event.code)) return;
      if (event.code.startsWith("Arrow")) event.preventDefault(); // no page scrolling
      pressedKeysRef.current.add(event.code);
      routeRef.current.points = [];
      lastInputTimeRef.current = performance.now();
    }
    function handleUp(event: KeyboardEvent) {
      pressedKeysRef.current.delete(event.code);
    }
    const keys = pressedKeysRef.current;
    window.addEventListener("keydown", handleDown);
    window.addEventListener("keyup", handleUp);
    return () => {
      window.removeEventListener("keydown", handleDown);
      window.removeEventListener("keyup", handleUp);
      keys.clear();
    };
  }, [isWorkOpen, routeRef, lastInputTimeRef]);

  // Keeps you inside the room, and lets you through the partition only at the open doorway.
  function blocked(fromX: number, toX: number, toZ: number): [number, number] {
    let x = MathUtils.clamp(toX, bounds.minX, bounds.maxX);
    const z = MathUtils.clamp(toZ, bounds.minZ, bounds.maxZ);
    const isInDoorway = isDoorOpen && z > doorway.nearZ && z < doorway.farZ;
    if (!isInDoorway) {
      x =
        fromX < doorway.x ? Math.min(x, doorway.x - PARTITION_CLEARANCE) : Math.max(x, doorway.x + PARTITION_CLEARANCE);
    }
    return [x, z];
  }

  useFrame((state, delta) => {
    const camera = state.camera;
    camera.rotation.order = "YXZ";
    const seconds = Math.min(delta, 0.1);
    const now = performance.now();
    let x = camera.position.x;
    let z = camera.position.z;
    const keys = pressedKeysRef.current;
    const walk = routeRef.current;

    const isWalkingByKeys = !isWorkOpen && [...keys].some((key) => key !== "ShiftLeft" && key !== "ShiftRight");
    const nearDoorway = Math.abs(x - doorway.x) < 1.6 && Math.abs(z - doorway.centerZ) < 1.8;
    if (isWalkingByKeys) {
      const turnLeft = keys.has("KeyQ") || keys.has("ArrowLeft") ? 1 : 0;
      const turnRight = keys.has("KeyE") || keys.has("ArrowRight") ? 1 : 0;
      yawRef.current += (turnLeft - turnRight) * TURN_SPEED * seconds;
      const forward =
        (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
      const sideways = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0);
      const length = Math.hypot(forward, sideways) || 1;
      const sinYaw = Math.sin(yawRef.current);
      const cosYaw = Math.cos(yawRef.current);
      let speed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? RUN_SPEED : WALK_SPEED;
      if (nearDoorway) speed *= DOOR_BOOST;
      let wantedX = ((-sinYaw * forward + cosYaw * sideways) / length) * speed;
      let wantedZ = ((-cosYaw * forward - sinYaw * sideways) / length) * speed;
      // Heading for the doorway: slide toward its middle, so you go through without aiming.
      const isHeadingAcross = Math.sign(wantedX) === Math.sign(doorway.x - x) && Math.abs(wantedX) > 0.3;
      if (isDoorOpen && nearDoorway && isHeadingAcross) {
        wantedZ += (doorway.centerZ - z) * DOOR_PULL;
        wantedX = Math.sign(wantedX) * Math.max(Math.abs(wantedX), speed * 0.7);
      }
      const ease = 1 - Math.exp(-ACCELERATION * seconds);
      velocityRef.current = [
        MathUtils.lerp(velocityRef.current[0], wantedX, ease),
        MathUtils.lerp(velocityRef.current[1], wantedZ, ease),
      ];
      [x, z] = blocked(x, x + velocityRef.current[0] * seconds, z + velocityRef.current[1] * seconds);
      lastInputTimeRef.current = now;
    } else if (walk.points.length === 0 && Math.hypot(...velocityRef.current) > 0.01) {
      // Keys let go: ease to a stop instead of stopping dead.
      const ease = 1 - Math.exp(-ACCELERATION * seconds);
      velocityRef.current = [
        MathUtils.lerp(velocityRef.current[0], 0, ease),
        MathUtils.lerp(velocityRef.current[1], 0, ease),
      ];
      [x, z] = blocked(x, x + velocityRef.current[0] * seconds, z + velocityRef.current[1] * seconds);
    } else if (walk.points.length > 0) {
      velocityRef.current = [0, 0];
      const [targetX, targetZ] = walk.points[0];
      const distance = Math.hypot(targetX - x, targetZ - z);
      const step = isMotionAllowed ? walk.speed * seconds : distance;
      if (distance <= step) {
        [x, z] = [targetX, targetZ];
        walk.points.shift();
      } else {
        [x, z] = blocked(x, x + ((targetX - x) / distance) * step, z + ((targetZ - z) / distance) * step);
      }
      // Turn to face the painting's wall while walking a route, the short way round.
      const turn = isMotionAllowed ? 1 - Math.exp(-TURN_EASING * seconds) : 1;
      if (walk.yaw !== null) {
        const difference = Math.atan2(Math.sin(walk.yaw - yawRef.current), Math.cos(walk.yaw - yawRef.current));
        yawRef.current += difference * turn;
      }
      pitchRef.current = MathUtils.lerp(pitchRef.current, 0, turn);
    } else if (isDriftAllowed && isMotionAllowed && now - (lastInputTimeRef.current ?? 0) > DRIFT_IDLE_MS) {
      // The slow walk: on to the next painting, a pause, and back at the ends.
      if (now > driftRef.current.restUntil) {
        const stop = nearestStop(x, z);
        if (stop + driftRef.current.direction > LAST_STOP || stop + driftRef.current.direction < 1) {
          driftRef.current.direction *= -1;
        }
        const next = Math.min(LAST_STOP, Math.max(1, stop + driftRef.current.direction));
        const target = standPoint(next);
        walk.points = routeBetween([x, z], target);
        walk.speed = DRIFT_SPEED;
        walk.yaw = facingYaw(next);
        const distance = Math.hypot(target[0] - x, target[1] - z);
        driftRef.current.restUntil = now + DRIFT_DWELL_MS + (distance / DRIFT_SPEED) * 1000;
      }
    }

    // Walking up to the closed door opens it.
    if (!isDoorOpen && Math.hypot(doorway.x - x, doorway.centerZ - z) < DOOR_TRIGGER_DISTANCE) {
      onDoorNeeded();
    }

    camera.position.set(x, EYE_HEIGHT, z);
    camera.rotation.set(pitchRef.current, yawRef.current, 0);
    positionRef.current = [x, z];

    const stop = nearestStop(x, z);
    if (stop !== reportedStopRef.current) {
      reportedStopRef.current = stop;
      onStopChange(stop);
    }
  });

  return null;
}
