"use client";

import { useFrame, useLoader } from "@react-three/fiber";
import { useRef } from "react";
import { Group } from "three";
import { SrgbTextureLoader } from "./SrgbTextureLoader";
import { tokens } from "@/styles/tokens";
import type { FramePosition } from "./sceneLayout";
import type { SceneWork } from "./sceneWorks";

const PAINTING_HEIGHT = 1.1;
const FRAME_BORDER = 0.08;
const FRAME_DEPTH = 0.06;

type FloatingFrameProps = {
  sceneWork: SceneWork;
  position: FramePosition;
  cameraDistance: number;
  driftOffset: number;
  isMotionAllowed: boolean;
};

export function FloatingFrame({ sceneWork, position, cameraDistance, driftOffset, isMotionAllowed }: FloatingFrameProps) {
  const texture = useLoader(SrgbTextureLoader, sceneWork.textureUrl);
  const group = useRef<Group>(null);

  const paintingWidth = PAINTING_HEIGHT * sceneWork.aspectRatio;

  useFrame((state) => {
    if (!group.current || !isMotionAllowed) return;
    const time = state.clock.elapsedTime + driftOffset;
    group.current.position.y = position[1] + Math.sin(time * 0.4) * 0.12;
    group.current.rotation.z = Math.sin(time * 0.3) * 0.03;
  });

  return (
    <group ref={group} position={position} onUpdate={(self) => self.lookAt(0, 0, cameraDistance)}>
      <mesh position={[0, 0, -FRAME_DEPTH / 2]}>
        <boxGeometry args={[paintingWidth + FRAME_BORDER * 2, PAINTING_HEIGHT + FRAME_BORDER * 2, FRAME_DEPTH]} />
        <meshStandardMaterial color={tokens.color.dark.frame.hex} roughness={0.45} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[paintingWidth, PAINTING_HEIGHT]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}
