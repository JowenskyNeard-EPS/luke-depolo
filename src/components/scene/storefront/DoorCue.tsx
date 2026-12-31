"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { DoubleSide, type Mesh, type MeshBasicMaterial, Shape } from "three";
import { tokens } from "@/styles/tokens";
import { DOOR_CENTER_X } from "./storefrontLayout";

// A chevron on the wet sidewalk in front of the open door: the way in, once the gallery is ready.
export function DoorCue({ isVisible, isMotionAllowed }: { isVisible: boolean; isMotionAllowed: boolean }) {
  const meshRef = useRef<Mesh>(null);
  const shape = useMemo(() => {
    const chevron = new Shape();
    chevron.moveTo(-0.34, 0);
    chevron.lineTo(0, 0.34);
    chevron.lineTo(0.34, 0);
    chevron.lineTo(0.34, -0.12);
    chevron.lineTo(0, 0.22);
    chevron.lineTo(-0.34, -0.12);
    chevron.closePath();
    return chevron;
  }, []);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const material = mesh.material as MeshBasicMaterial;
    const target = isVisible ? (isMotionAllowed ? 0.55 + Math.sin(state.clock.elapsedTime * 2.4) * 0.3 : 0.8) : 0;
    material.opacity += (target - material.opacity) * 0.1;
    mesh.visible = material.opacity > 0.01;
  });

  return (
    <mesh ref={meshRef} position={[DOOR_CENTER_X, 0.02, 2.2]} rotation={[-Math.PI / 2, 0, 0]}>
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial
        color={tokens.color.dark.text.hex}
        transparent
        opacity={0}
        side={DoubleSide}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}
