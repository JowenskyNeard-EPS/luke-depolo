"use client";

import { useLoader } from "@react-three/fiber";
import { tokens } from "@/styles/tokens";
import { SrgbTextureLoader } from "../SrgbTextureLoader";
import { PRINT_CENTER_Y, PRINT_HEIGHT, PRINT_WIDTH, WALL_Z } from "./studioLayout";

const MOUNT_DEPTH = 0.03; // mounted on a thin board, flat against the wall
const MOUNT_COLOR = tokens.color.dark.surface.hex;
const FIXTURE_COLOR = tokens.color.dark["surface-raised"].hex;
const LIGHT_COLOR = tokens.color.dark["scene-light"].hex;

// Luke's photograph, alone in the first room, lit by the spotlight above it.
// The image is already graded to match the room (public/scene/luke-print.webp).
export function LukePrint() {
  const texture = useLoader(SrgbTextureLoader, "/scene/luke-print.webp");
  const fixtureY = PRINT_CENTER_Y + PRINT_HEIGHT / 2 + 0.3;

  return (
    <group position={[0, 0, WALL_Z + MOUNT_DEPTH / 2 + 0.01]}>
      <mesh position={[0, PRINT_CENTER_Y, 0]}>
        <boxGeometry args={[PRINT_WIDTH, PRINT_HEIGHT, MOUNT_DEPTH]} />
        <meshStandardMaterial color={MOUNT_COLOR} roughness={1} />
      </mesh>
      <mesh position={[0, PRINT_CENTER_Y, MOUNT_DEPTH / 2 + 0.001]}>
        <planeGeometry args={[PRINT_WIDTH, PRINT_HEIGHT]} />
        <meshStandardMaterial map={texture} roughness={0.9} metalness={0} />
      </mesh>

      {/* A picture light above the print, like the gallery's, but larger. */}
      <mesh position={[0, fixtureY, 0.1]}>
        <boxGeometry args={[1.0, 0.05, 0.12]} />
        <meshBasicMaterial color={FIXTURE_COLOR} />
      </mesh>
      <mesh position={[0, fixtureY - 0.03, 0.15]}>
        <boxGeometry args={[0.9, 0.012, 0.02]} />
        <meshBasicMaterial color={LIGHT_COLOR} />
      </mesh>
    </group>
  );
}
