"use client";

import { useFrame, useLoader } from "@react-three/fiber";
import { useRef } from "react";
import { Group } from "three";
import { tokens } from "@/styles/tokens";
import type { SceneWork } from "../sceneWorks";
import { SrgbTextureLoader } from "../SrgbTextureLoader";
import { BACK_WALL_Z, LIGHT_Y, PAINTING_CENTER_Y, PAINTING_HEIGHT, WALL_END_X, WALL_Z, WIRE_Y } from "./studioLayout";

const CLIP_COLOR = tokens.color.dark["text-muted"].hex;
const FIXTURE_COLOR = tokens.color.dark["surface-raised"].hex;
const LIGHT_COLOR = tokens.color.dark["scene-light"].hex;

type HangingPaintingProps = {
  sceneWork: SceneWork;
  x: number;
  // Walk prototype: the back wall faces the main wall; the end wall closes the far end of the gallery.
  // On the end wall, `x` is the position along it (z).
  wall?: "main" | "back" | "end";
  swayOffset: number;
  isMotionAllowed: boolean;
  onSelect?: () => void;
};

const WALL_TURNS = { main: 0, back: Math.PI, end: -Math.PI / 2 };

function wallPosition(wall: "main" | "back" | "end", along: number): [number, number, number] {
  if (wall === "end") return [WALL_END_X - 0.05, 0, along];
  return [along, 0, wall === "back" ? BACK_WALL_Z - 0.05 : WALL_Z + 0.05];
}

// A painting with no frame, hanging from the wire by two clips, under a small picture light.
export function HangingPainting({
  sceneWork,
  x,
  wall = "main",
  swayOffset,
  isMotionAllowed,
  onSelect,
}: HangingPaintingProps) {
  const texture = useLoader(SrgbTextureLoader, sceneWork.textureUrl);
  const swing = useRef<Group>(null);
  const width = PAINTING_HEIGHT * sceneWork.aspectRatio;
  const clipOffset = width * 0.32;

  useFrame((state) => {
    if (!swing.current || !isMotionAllowed) return;
    swing.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.6 + swayOffset) * 0.012;
  });

  return (
    <group position={wallPosition(wall, x)} rotation={[0, WALL_TURNS[wall], 0]}>
      {/* Picture light above the painting */}
      <mesh position={[0, LIGHT_Y, 0.08]}>
        <boxGeometry args={[0.7, 0.05, 0.1]} />
        <meshBasicMaterial color={FIXTURE_COLOR} />
      </mesh>
      <mesh position={[0, LIGHT_Y - 0.03, 0.12]}>
        <boxGeometry args={[0.6, 0.012, 0.02]} />
        <meshBasicMaterial color={LIGHT_COLOR} />
      </mesh>

      {/* The painting swings a little from the wire */}
      <group ref={swing} position={[0, WIRE_Y, 0]}>
        {[-clipOffset, clipOffset].map((clipX) => (
          <mesh key={clipX} position={[clipX, -0.06, 0.02]}>
            <boxGeometry args={[0.04, 0.14, 0.02]} />
            <meshBasicMaterial color={CLIP_COLOR} />
          </mesh>
        ))}
        <mesh
          position={[0, PAINTING_CENTER_Y - WIRE_Y, 0.01]}
          onClick={(event) => {
            event.stopPropagation();
            if (event.delta > 6) return; // a drag to look around, not a click
            onSelect?.();
          }}
          onPointerOver={() => (document.body.style.cursor = onSelect ? "pointer" : "auto")}
          onPointerOut={() => (document.body.style.cursor = "auto")}
        >
          <planeGeometry args={[width, PAINTING_HEIGHT]} />
          <meshBasicMaterial map={texture} color={LIGHT_COLOR} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
