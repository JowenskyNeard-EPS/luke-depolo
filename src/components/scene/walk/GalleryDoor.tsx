"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { Group, MathUtils } from "three";
import { tokens } from "@/styles/tokens";
import { DOOR_CENTER_Z, DOOR_HEIGHT, DOOR_WIDTH, FLOOR_Y, PARTITION_X } from "../studio/studioLayout";

const OPEN_SPEED = 7; // quick, so you never wait at the door
const DOOR_COLOR = tokens.color.dark.border.hex; // warm umber, lighter than the walls
const HANDLE_COLOR = tokens.color.dark["text-muted"].hex;

type GalleryDoorProps = {
  isOpen: boolean;
  isMotionAllowed: boolean;
  onOpen: () => void;
};

// A sliding door in the partition. It slides into the wall when it opens, so nothing swings into your path.
export function GalleryDoor({ isOpen, isMotionAllowed, onOpen }: GalleryDoorProps) {
  const panel = useRef<Group>(null);

  useFrame((_, delta) => {
    if (!panel.current) return;
    const target = isOpen ? DOOR_WIDTH : 0;
    const blend = isMotionAllowed ? 1 - Math.exp(-OPEN_SPEED * Math.min(delta, 0.1)) : 1;
    panel.current.position.z = MathUtils.lerp(panel.current.position.z, target, blend);
  });

  return (
    <group position={[PARTITION_X, FLOOR_Y + DOOR_HEIGHT / 2, DOOR_CENTER_Z]}>
      <group ref={panel}>
        <mesh
          onClick={(event) => {
            event.stopPropagation();
            if (event.delta <= 6) onOpen();
          }}
          onPointerOver={() => (document.body.style.cursor = isOpen ? "auto" : "pointer")}
          onPointerOut={() => (document.body.style.cursor = "auto")}
        >
          <boxGeometry args={[0.06, DOOR_HEIGHT - 0.02, DOOR_WIDTH - 0.02]} />
          {/* Not lit by the scene, so the door is always visible in the dark room. */}
          <meshBasicMaterial color={DOOR_COLOR} />
        </mesh>
        {[-0.05, 0.05].map((side) => (
          <mesh key={side} position={[side, -0.1, -DOOR_WIDTH / 2 + 0.15]}>
            <boxGeometry args={[0.03, 0.4, 0.04]} />
            <meshBasicMaterial color={HANDLE_COLOR} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
