"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import { MathUtils } from "three";
import { stopXPositions, WALL_Z } from "./studioLayout";

const CAMERA_HEIGHT = 0.3;
const WIDE_DISTANCE = 6;
const NARROW_DISTANCE = 9;
const NARROW_MAXIMUM_ASPECT = 0.8;
const GLIDE_SPEED = 2.2; // higher is faster
const LOOK_AROUND = 0.12;
const POINTER_EASING = 1.2; // how fast the lean follows the pointer; lower is calmer

// Drift: when nobody touches anything, the camera walks slowly along the wall and back.
const DRIFT_SPEED = 0.25; // world units per second; about 12 seconds from one painting to the next
const DRIFT_EASING = 0.8; // how fast the drift speeds up and slows down
const DRIFT_IDLE_MS = 1500;
const DRIFT_TURN_REST_MS = 2000;
// The drift walks the gallery only: from the first painting to the last, never back into Luke's room.
const firstStopX = stopXPositions[1];
const lastStopX = stopXPositions[stopXPositions.length - 1];

function nearestStop(x: number) {
  let nearest = 0;
  stopXPositions.forEach((stopX, index) => {
    if (Math.abs(stopX - x) < Math.abs(stopXPositions[nearest] - x)) nearest = index;
  });
  return nearest;
}

type CameraRigProps = {
  targetX: number;
  isMotionAllowed: boolean;
  isDriftAllowed: boolean;
  lastInputTime: RefObject<number>;
  onDriftStop: (stop: number) => void;
};

// The camera walks along the wall to the current stop, and leans a little with the pointer.
// While idle it drifts; the caption follows the nearest painting, and any input stops at that painting.
export function CameraRig({ targetX, isMotionAllowed, isDriftAllowed, lastInputTime, onDriftStop }: CameraRigProps) {
  const aspectRatio = useThree((state) => state.size.width / state.size.height);
  const distance = aspectRatio < NARROW_MAXIMUM_ASPECT ? NARROW_DISTANCE : WIDE_DISTANCE;
  const invalidate = useThree((state) => state.invalidate);
  const smoothedPointerX = useRef(0);
  const drift = useRef({ isActive: false, x: 0, speed: 0, direction: 1, restUntil: 0, reportedStop: -1 });

  // With reduced motion the canvas draws only on demand: draw once at the new stop.
  useEffect(() => invalidate(), [targetX, distance, invalidate]);

  useFrame((state, delta) => {
    const camera = state.camera;
    const now = performance.now();
    const seconds = Math.min(delta, 0.1);
    const driftState = drift.current;
    const isIdle = isDriftAllowed && now - (lastInputTime.current ?? 0) > DRIFT_IDLE_MS;

    let goalX = targetX;
    if (isIdle) {
      if (!driftState.isActive) {
        // Start from the stop the visitor chose, not from where the camera is mid-glide,
        // so the caption never jumps back to the previous painting.
        Object.assign(driftState, { isActive: true, x: targetX, speed: 0, reportedStop: nearestStop(targetX) });
      }
      if (driftState.direction === 1 && driftState.x >= lastStopX) {
        Object.assign(driftState, { direction: -1, restUntil: now + DRIFT_TURN_REST_MS });
      } else if (driftState.direction === -1 && driftState.x <= firstStopX) {
        Object.assign(driftState, { direction: 1, restUntil: now + DRIFT_TURN_REST_MS });
      }
      const goalSpeed = now < driftState.restUntil ? 0 : driftState.direction * DRIFT_SPEED;
      driftState.speed += (goalSpeed - driftState.speed) * (1 - Math.exp(-DRIFT_EASING * seconds));
      driftState.x = MathUtils.clamp(driftState.x + driftState.speed * seconds, firstStopX, lastStopX);
      goalX = driftState.x;
      const stop = nearestStop(driftState.x);
      if (stop !== driftState.reportedStop) {
        driftState.reportedStop = stop;
        onDriftStop(stop);
      }
    } else {
      driftState.isActive = false;
    }

    smoothedPointerX.current = MathUtils.lerp(smoothedPointerX.current, state.pointer.x, 1 - Math.exp(-POINTER_EASING * delta));
    const lean = isMotionAllowed ? smoothedPointerX.current * LOOK_AROUND : 0;
    // The camera glides toward the stop, or toward the drift while idle.
    const blend = isMotionAllowed ? 1 - Math.exp(-GLIDE_SPEED * delta) : 1;
    camera.position.x = MathUtils.lerp(camera.position.x, goalX + lean, blend);
    camera.position.y = CAMERA_HEIGHT;
    camera.position.z = MathUtils.lerp(camera.position.z, distance, blend);
    camera.lookAt(camera.position.x - lean * 0.5, 0.15, WALL_Z);
  });

  return null;
}
