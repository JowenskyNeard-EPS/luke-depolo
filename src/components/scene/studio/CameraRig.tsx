"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { MathUtils } from "three";
import { WALL_Z } from "./studioLayout";

const CAMERA_HEIGHT = 0.3;
const WIDE_DISTANCE = 6;
const NARROW_DISTANCE = 9;
const NARROW_MAXIMUM_ASPECT = 0.8;
const GLIDE_SPEED = 2.2; // higher is faster
const LOOK_AROUND = 0.35;

type CameraRigProps = { targetX: number; isMotionAllowed: boolean };

// The camera walks along the wall to the current stop, and leans a little with the pointer.
export function CameraRig({ targetX, isMotionAllowed }: CameraRigProps) {
  const aspectRatio = useThree((state) => state.size.width / state.size.height);
  const distance = aspectRatio < NARROW_MAXIMUM_ASPECT ? NARROW_DISTANCE : WIDE_DISTANCE;
  const invalidate = useThree((state) => state.invalidate);

  // With reduced motion the canvas draws only on demand: draw once at the new stop.
  useEffect(() => invalidate(), [targetX, distance, invalidate]);

  useFrame((state, delta) => {
    const camera = state.camera;
    const lean = isMotionAllowed ? state.pointer.x * LOOK_AROUND : 0;
    const blend = isMotionAllowed ? 1 - Math.exp(-GLIDE_SPEED * delta) : 1;
    camera.position.x = MathUtils.lerp(camera.position.x, targetX + lean, blend);
    camera.position.y = CAMERA_HEIGHT;
    camera.position.z = MathUtils.lerp(camera.position.z, distance, blend);
    camera.lookAt(camera.position.x - lean * 0.5, 0.15, WALL_Z);
  });

  return null;
}
