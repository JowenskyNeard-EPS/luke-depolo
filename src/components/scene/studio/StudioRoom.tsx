"use client";

import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { MirroredRepeatWrapping } from "three";
import { tokens } from "@/styles/tokens";
import { SrgbTextureLoader } from "../SrgbTextureLoader";
import {
  FLOOR_Y,
  PARTITION_DEPTH,
  PARTITION_THICKNESS,
  PARTITION_X,
  WALL_END_X,
  WALL_HEIGHT,
  WALL_START_X,
  WALL_WIDTH,
  WALL_Z,
  WIRE_Y,
  wallMarks,
} from "./studioLayout";
import { createPoolTexture, createWallTexture } from "./wallTexture";

const PARTITION_COLOR = tokens.color.dark.wall.hex;
const WIRE_COLOR = tokens.color.dark["text-muted"].hex;
const FLOOR_COLOR = tokens.color.dark.background.hex;
const GLOW_COLOR = tokens.color.dark["scene-glow"].hex;
const RUG_DEPTH = 3.2;
const RUG_TILE_WIDTH = 2.4;

function WallMark({ file, x, y, height, tilt }: { file: string; x: number; y: number; height: number; tilt: number }) {
  const texture = useLoader(SrgbTextureLoader, file);
  const aspect = texture.image ? texture.image.width / texture.image.height : 0.7;
  return (
    <mesh position={[x, y, WALL_Z + 0.01]} rotation={[0, 0, tilt]}>
      <planeGeometry args={[height * aspect, height]} />
      <meshBasicMaterial map={texture} transparent opacity={0.16} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

// The room: a rough dark wall with his drawings on it, a wire along it, and his red rug on the floor.
export function StudioRoom() {
  const wallTexture = useMemo(() => createWallTexture(), []);
  useEffect(() => () => wallTexture.dispose(), [wallTexture]);
  const poolTexture = useMemo(() => createPoolTexture(GLOW_COLOR), []);
  useEffect(() => () => poolTexture.dispose(), [poolTexture]);

  const rugTexture = useLoader(SrgbTextureLoader, "/scene/studio/rug.webp");
  const rugRepeat = WALL_WIDTH / RUG_TILE_WIDTH;
  const tiledRug = useMemo(() => {
    const tiled = rugTexture.clone();
    tiled.wrapS = MirroredRepeatWrapping;
    tiled.wrapT = MirroredRepeatWrapping;
    tiled.repeat.set(rugRepeat, 1.3);
    tiled.needsUpdate = true;
    return tiled;
  }, [rugTexture, rugRepeat]);
  useEffect(() => () => tiledRug.dispose(), [tiledRug]);

  const wallCenterX = (WALL_START_X + WALL_END_X) / 2;

  return (
    <>
      <mesh position={[wallCenterX, FLOOR_Y + WALL_HEIGHT / 2, WALL_Z]}>
        <planeGeometry args={[WALL_WIDTH, WALL_HEIGHT]} />
        <meshBasicMaterial map={wallTexture} toneMapped={false} />
      </mesh>

      {/* The wire runs only in the gallery, from the partition on. */}
      <mesh position={[(PARTITION_X + WALL_END_X) / 2, WIRE_Y, WALL_Z + 0.06]}>
        <boxGeometry args={[WALL_END_X - PARTITION_X, 0.008, 0.008]} />
        <meshBasicMaterial color={WIRE_COLOR} />
      </mesh>

      {/* The partition between Luke's room and the gallery. */}
      <mesh position={[PARTITION_X, FLOOR_Y + WALL_HEIGHT / 2, WALL_Z + PARTITION_DEPTH / 2]}>
        <boxGeometry args={[PARTITION_THICKNESS, WALL_HEIGHT, PARTITION_DEPTH]} />
        <meshStandardMaterial color={PARTITION_COLOR} roughness={1} />
      </mesh>

      {wallMarks.map(([file, x, y, height, tilt], index) => (
        <WallMark key={index} file={file} x={x} y={y} height={height} tilt={tilt} />
      ))}

      <mesh position={[wallCenterX, FLOOR_Y, WALL_Z + 6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[WALL_WIDTH, 12]} />
        <meshBasicMaterial color={FLOOR_COLOR} />
      </mesh>
      <mesh position={[wallCenterX, FLOOR_Y + 0.005, WALL_Z + RUG_DEPTH / 2 + 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[WALL_WIDTH, RUG_DEPTH]} />
        <meshBasicMaterial map={tiledRug} color={tokens.color.dark["text-muted"].hex} toneMapped={false} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 0.01, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4, 3]} />
        <meshBasicMaterial map={poolTexture} transparent opacity={0.35} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}
