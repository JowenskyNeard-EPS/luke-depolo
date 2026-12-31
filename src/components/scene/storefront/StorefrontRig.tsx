"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import { MathUtils, type PerspectiveCamera } from "three";
import {
  DOOR_CENTER_X,
  EYE_HEIGHT,
  facingYaw,
  isInsideGallery,
  isNearDoorway,
  LAST_STOP,
  nearestStop,
  routeBetween,
  standPoint,
  step,
  STILL_CAMERA,
  type Point,
} from "./storefrontLayout";

// First-person camera for the storefront (it began as a copy of the walk prototype's rig, now deleted):
// real walls, a doorway in the shop front, and an opening shot that matches the still.
const WALK_SPEED = 2.4; // metres per second with the keys
const RUN_SPEED = 4.8; // with Shift held
const ACCELERATION = 8;
export const AUTO_WALK_SPEED = 2.4; // arrows and taps
const DRIFT_SPEED = 0.5;
const DRIFT_IDLE_MS = 8000;
const DRIFT_DWELL_MS = 3500;
const LOOK_SENSITIVITY = 0.0035;
const MAX_PITCH = 0.35;
const TURN_EASING = 3;
const TURN_SPEED = 1.6;
const DOOR_PULL = 3;
const WALK_FOV = 58; // vertical degrees inside the gallery; out on the street the lens is the still's
// The still's narrow lens makes walking on the street look slow, so the street is crossed faster.
const STREET_SPEED_FACTOR = 2;
const LENS_EASING = 3.5; // how fast the lens widens as you step inside, and narrows as you step out
// On the street you can look up and down only this far, so the empty night sky stays out of view.
const STREET_MAX_PITCH = 0.12;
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

export type WalkRoute = { points: Point[]; speed: number; yaw: number | null };

type StorefrontRigProps = {
  routeRef: RefObject<WalkRoute>;
  positionRef: RefObject<Point>;
  lastInputTimeRef: RefObject<number>;
  isMotionAllowed: boolean;
  isWorkOpen: boolean;
  isEntryOpen: boolean;
  isDriftAllowed: boolean;
  isDragToLookOn: boolean;
  onStopChange: (stop: number) => void;
};

// The still is 16:9 and shown with "cover": on a narrower screen its sides are cut off, on a wider one its top and
// bottom. These give the 3D camera the same framing, so the fade from the still is seamless on any screen.
const STILL_ASPECT = 16 / 9;
function stillFov(aspect: number) {
  const halfWidth = Math.tan(MathUtils.degToRad(STILL_CAMERA.horizontalFov / 2));
  return MathUtils.radToDeg(2 * Math.atan(halfWidth / Math.max(aspect, STILL_ASPECT)));
}
function stillShiftPixels(width: number, height: number) {
  const shownImageWidth = Math.max(width, height * STILL_ASPECT);
  return STILL_CAMERA.shiftY * shownImageWidth;
}

export function StorefrontRig({
  routeRef,
  positionRef,
  lastInputTimeRef,
  isMotionAllowed,
  isWorkOpen,
  isEntryOpen,
  isDriftAllowed,
  isDragToLookOn,
  onStopChange,
}: StorefrontRigProps) {
  const canvas = useThree((state) => state.gl.domElement);
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const pressedKeysRef = useRef(new Set<string>());
  const reportedStopRef = useRef(-1);
  const driftRef = useRef({ direction: 1, restUntil: 0 });
  const velocityRef = useRef<Point>([0, 0]);
  // 0: the still's lens (the street); 1: the walking lens (the gallery). It eases between them at the doorway.
  const lensRef = useRef(0);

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

  useEffect(() => {
    function handleDown(event: KeyboardEvent) {
      if (isWorkOpen || !MOVE_KEYS.has(event.code)) return;
      if (event.code.startsWith("Arrow")) event.preventDefault();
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

  useFrame((state, delta) => {
    const camera = state.camera as PerspectiveCamera;
    camera.rotation.order = "YXZ";
    const seconds = Math.min(delta, 0.1);
    const now = performance.now();
    let x = camera.position.x;
    let z = camera.position.z;
    const keys = pressedKeysRef.current;
    const walk = routeRef.current;

    // On the street the lens and lens shift are the still's, so the shop front and the sidewalk fill the screen and
    // walking toward them looks natural. Stepping inside eases to the wider walking lens, and back out again.
    const lensTarget = isInsideGallery(z) ? 1 : 0;
    lensRef.current = isMotionAllowed
      ? MathUtils.lerp(lensRef.current, lensTarget, 1 - Math.exp(-LENS_EASING * seconds))
      : lensTarget;
    if (Math.abs(lensRef.current - lensTarget) < 0.001) lensRef.current = lensTarget;
    const blend = MathUtils.smoothstep(lensRef.current, 0, 1);
    const { width, height } = state.size;
    const fov = MathUtils.lerp(stillFov(width / height), WALK_FOV, blend);
    const shift = stillShiftPixels(width, height) * (1 - blend);
    if (Math.abs(camera.fov - fov) > 0.001 || shift > 0 || camera.view) {
      camera.fov = fov;
      if (shift > 0.01) camera.setViewOffset(width, height, 0, -shift, width, height);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    }

    const isWalkingByKeys = !isWorkOpen && [...keys].some((key) => key !== "ShiftLeft" && key !== "ShiftRight");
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
      const streetFactor = isInsideGallery(z) ? 1 : STREET_SPEED_FACTOR;
      const speed = (keys.has("ShiftLeft") || keys.has("ShiftRight") ? RUN_SPEED : WALK_SPEED) * streetFactor;
      let wantedX = ((-sinYaw * forward + cosYaw * sideways) / length) * speed;
      const wantedZ = ((-cosYaw * forward - sinYaw * sideways) / length) * speed;
      // Walking at the doorway (toward or away from the shop): slide to its middle.
      if (isEntryOpen && isNearDoorway(x, z) && Math.abs(wantedZ) > 0.3) {
        wantedX += (DOOR_CENTER_X - x) * DOOR_PULL;
      }
      const ease = 1 - Math.exp(-ACCELERATION * seconds);
      velocityRef.current = [
        MathUtils.lerp(velocityRef.current[0], wantedX, ease),
        MathUtils.lerp(velocityRef.current[1], wantedZ, ease),
      ];
      [x, z] = step(x, z, x + velocityRef.current[0] * seconds, z + velocityRef.current[1] * seconds, isEntryOpen);
      lastInputTimeRef.current = now;
    } else if (walk.points.length === 0 && Math.hypot(...velocityRef.current) > 0.01) {
      const ease = 1 - Math.exp(-ACCELERATION * seconds);
      velocityRef.current = [
        MathUtils.lerp(velocityRef.current[0], 0, ease),
        MathUtils.lerp(velocityRef.current[1], 0, ease),
      ];
      [x, z] = step(x, z, x + velocityRef.current[0] * seconds, z + velocityRef.current[1] * seconds, isEntryOpen);
    } else if (walk.points.length > 0) {
      velocityRef.current = [0, 0];
      const [targetX, targetZ] = walk.points[0];
      const distance = Math.hypot(targetX - x, targetZ - z);
      const streetFactor = isInsideGallery(z) ? 1 : STREET_SPEED_FACTOR;
      const stepLength = isMotionAllowed ? walk.speed * streetFactor * seconds : distance;
      if (distance <= stepLength) {
        [x, z] = [targetX, targetZ];
        walk.points.shift();
      } else {
        const nextX = x + ((targetX - x) / distance) * stepLength;
        const nextZ = z + ((targetZ - z) / distance) * stepLength;
        [x, z] = step(x, z, nextX, nextZ, isEntryOpen);
      }
      // Look where you are going, and turn to the painting only on the last stretch.
      const turn = isMotionAllowed ? 1 - Math.exp(-TURN_EASING * seconds) : 1;
      const isLastStretch = walk.points.length <= 1 && distance < 2.5;
      const wantedYaw = isLastStretch || distance < 0.05 ? walk.yaw : Math.atan2(-(targetX - x), -(targetZ - z));
      if (wantedYaw !== null) {
        const difference = Math.atan2(Math.sin(wantedYaw - yawRef.current), Math.cos(wantedYaw - yawRef.current));
        yawRef.current += difference * turn;
      }
      pitchRef.current = MathUtils.lerp(pitchRef.current, 0, turn);
    } else if (isDriftAllowed && isMotionAllowed && now - (lastInputTimeRef.current ?? 0) > DRIFT_IDLE_MS) {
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

    if (!isInsideGallery(z)) {
      pitchRef.current = MathUtils.clamp(pitchRef.current, -STREET_MAX_PITCH, STREET_MAX_PITCH);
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
