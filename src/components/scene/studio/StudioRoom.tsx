"use client";

import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { MirroredRepeatWrapping } from "three";
import { tokens } from "@/styles/tokens";
import { SrgbTextureLoader } from "../SrgbTextureLoader";
import {
  BACK_WALL_Z,
  DOOR_FAR_Z,
  DOOR_HEIGHT,
  DOOR_NEAR_Z,
  FLOOR_Y,
  WALL_TOP_Y,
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
import {
  createConcreteTexture,
  createStuccoTexture,
  createPlasterTexture,
  createPoolTexture,
  createWallTexture,
  PLASTER_TILE_SIZE,
} from "./wallTexture";

const PARTITION_COLOR = tokens.color.dark.wall.hex;
const WIRE_COLOR = tokens.color.dark["text-muted"].hex;
const FLOOR_COLOR = tokens.color.dark.background.hex;
const GLOW_COLOR = tokens.color.dark["scene-glow"].hex;
const RUG_DEPTH = 3.2; // the strip along the wall on the home page; the closed room is carpeted wall to wall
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

type StudioRoomProps = {
  // Walk prototype: close the room (end walls, back wall, ceiling), put a door in the partition,
  // give Luke's room a concrete floor and carpet the gallery.
  isClosed?: boolean;
  // Walk prototype: where the paintings hang (for the light pools) and where the screen glows.
  paintingXs?: number[];
  screen?: { x: number; y: number; width: number };
};

// A flat surface of plaster, the same on every wall of the closed room. Not lit by the scene, so it never goes black.
function PlasterBox({ size, position }: { size: [number, number, number]; position: [number, number, number] }) {
  const [width, height, depth] = size;
  const texture = useMemo(
    () => createPlasterTexture(Math.max(width, depth) / PLASTER_TILE_SIZE, height / PLASTER_TILE_SIZE),
    [width, height, depth],
  );
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

// Walk prototype: pale stucco walls and ceiling in Luke's room, dimmed, lit only by the projection.
function StuccoPlane({
  size,
  position,
  rotation = [0, 0, 0],
}: {
  size: [number, number];
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const [width, height] = size;
  const texture = useMemo(() => createStuccoTexture(width / 2, height / 2), [width, height]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={texture} color={STUCCO_TINT} toneMapped={false} />
    </mesh>
  );
}

const STUCCO_TINT = tokens.color.dark["surface-raised"].hex; // dark: the projection is the only light

// Luke's room: stucco on the walls and ceiling, over the plaster, with nothing on them but his projected picture.
function LukesRoomConcrete() {
  const height = WALL_HEIGHT;
  const centerY = FLOOR_Y + height / 2;
  const depth = BACK_WALL_Z - WALL_Z;
  const centerZ = (WALL_Z + BACK_WALL_Z) / 2;
  const innerX = PARTITION_X - PARTITION_THICKNESS / 2; // the partition's face on Luke's side
  const roomWidth = innerX - WALL_START_X;
  const roomCenterX = (WALL_START_X + innerX) / 2;
  const lintelHeight = WALL_TOP_Y - (FLOOR_Y + DOOR_HEIGHT);
  const facePartition: [number, number, number] = [0, -Math.PI / 2, 0];
  return (
    <>
      <StuccoPlane size={[roomWidth, height]} position={[roomCenterX, centerY, WALL_Z + 0.01]} />
      <StuccoPlane
        size={[depth, height]}
        position={[WALL_START_X + 0.06, centerY, centerZ]}
        rotation={[0, Math.PI / 2, 0]}
      />
      <StuccoPlane
        size={[roomWidth, height]}
        position={[roomCenterX, centerY, BACK_WALL_Z - 0.06]}
        rotation={[0, Math.PI, 0]}
      />
      <StuccoPlane
        size={[DOOR_NEAR_Z - WALL_Z, height]}
        position={[innerX - 0.005, centerY, (WALL_Z + DOOR_NEAR_Z) / 2]}
        rotation={facePartition}
      />
      <StuccoPlane
        size={[BACK_WALL_Z - DOOR_FAR_Z, height]}
        position={[innerX - 0.005, centerY, (DOOR_FAR_Z + BACK_WALL_Z) / 2]}
        rotation={facePartition}
      />
      <StuccoPlane
        size={[DOOR_FAR_Z - DOOR_NEAR_Z, lintelHeight]}
        position={[innerX - 0.005, WALL_TOP_Y - lintelHeight / 2, (DOOR_NEAR_Z + DOOR_FAR_Z) / 2]}
        rotation={facePartition}
      />
      <StuccoPlane
        size={[roomWidth, depth]}
        position={[roomCenterX, WALL_TOP_Y - 0.01, centerZ]}
        rotation={[Math.PI / 2, 0, 0]}
      />
    </>
  );
}

const TRIM_COLOR = tokens.color.dark["text-muted"].hex;
const TRIM = 0.06;

// The partition reaches the back wall, with a doorway in it; end walls, back wall and ceiling close the room.
function ClosedRoom() {
  const height = WALL_HEIGHT;
  const centerY = FLOOR_Y + height / 2;
  const width = WALL_END_X - WALL_START_X;
  const depth = BACK_WALL_Z - WALL_Z;
  const centerX = (WALL_START_X + WALL_END_X) / 2;
  const centerZ = (WALL_Z + BACK_WALL_Z) / 2;
  const lintelHeight = WALL_TOP_Y - (FLOOR_Y + DOOR_HEIGHT);
  const doorCenterZ = (DOOR_NEAR_Z + DOOR_FAR_Z) / 2;
  const doorWidth = DOOR_FAR_Z - DOOR_NEAR_Z;
  return (
    <>
      <PlasterBox
        size={[PARTITION_THICKNESS, height, DOOR_NEAR_Z - WALL_Z]}
        position={[PARTITION_X, centerY, (WALL_Z + DOOR_NEAR_Z) / 2]}
      />
      <PlasterBox
        size={[PARTITION_THICKNESS, height, BACK_WALL_Z - DOOR_FAR_Z]}
        position={[PARTITION_X, centerY, (DOOR_FAR_Z + BACK_WALL_Z) / 2]}
      />
      <PlasterBox
        size={[PARTITION_THICKNESS, lintelHeight, doorWidth]}
        position={[PARTITION_X, WALL_TOP_Y - lintelHeight / 2, doorCenterZ]}
      />

      {/* A light trim around the doorway, so the door reads in the dark. */}
      {[DOOR_NEAR_Z, DOOR_FAR_Z].map((z) => (
        <mesh key={z} position={[PARTITION_X, FLOOR_Y + DOOR_HEIGHT / 2, z]}>
          <boxGeometry args={[PARTITION_THICKNESS + 0.04, DOOR_HEIGHT, TRIM]} />
          <meshBasicMaterial color={TRIM_COLOR} />
        </mesh>
      ))}
      <mesh position={[PARTITION_X, FLOOR_Y + DOOR_HEIGHT, doorCenterZ]}>
        <boxGeometry args={[PARTITION_THICKNESS + 0.04, TRIM, doorWidth + TRIM]} />
        <meshBasicMaterial color={TRIM_COLOR} />
      </mesh>

      <PlasterBox size={[width, height, 0.1]} position={[centerX, centerY, BACK_WALL_Z]} />
      <PlasterBox size={[0.1, height, depth]} position={[WALL_START_X, centerY, centerZ]} />
      <PlasterBox size={[0.1, height, depth]} position={[WALL_END_X, centerY, centerZ]} />
      <mesh position={[centerX, WALL_TOP_Y, centerZ]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial color={tokens.color.dark.background.hex} />
      </mesh>
      <LukesRoomConcrete />
    </>
  );
}

// The room: a rough dark wall with his drawings on it, a wire along it, and his red rug on the floor.
export function StudioRoom({ isClosed = false, paintingXs, screen }: StudioRoomProps) {
  const wallTexture = useMemo(
    () =>
      createWallTexture({
        paintingXs,
        extraLight: screen && {
          x: screen.x,
          y: screen.y,
          radius: screen.width * 0.75,
          color: tokens.color.dark["scene-light"].hex,
          strength: 0.2,
        },
      }),
    [paintingXs, screen],
  );
  useEffect(() => () => wallTexture.dispose(), [wallTexture]);
  const poolTexture = useMemo(() => createPoolTexture(GLOW_COLOR), []);
  useEffect(() => () => poolTexture.dispose(), [poolTexture]);

  const rugTexture = useLoader(SrgbTextureLoader, "/scene/studio/rug.webp");
  const rugRepeat = (isClosed ? WALL_END_X - PARTITION_X : WALL_WIDTH) / RUG_TILE_WIDTH;
  const rugDepth = isClosed ? BACK_WALL_Z - WALL_Z : RUG_DEPTH;
  const galleryWidth = WALL_END_X - PARTITION_X;
  const lukeRoomWidth = PARTITION_X - WALL_START_X;
  const concrete = useMemo(
    () => (isClosed ? createConcreteTexture(lukeRoomWidth / 3, (BACK_WALL_Z - WALL_Z) / 3) : null),
    [isClosed, lukeRoomWidth],
  );
  useEffect(() => () => concrete?.dispose(), [concrete]);
  const rugRows = (1.3 * rugDepth) / RUG_DEPTH;
  const tiledRug = useMemo(() => {
    const tiled = rugTexture.clone();
    tiled.wrapS = MirroredRepeatWrapping;
    tiled.wrapT = MirroredRepeatWrapping;
    tiled.repeat.set(rugRepeat, rugRows);
    tiled.needsUpdate = true;
    return tiled;
  }, [rugTexture, rugRepeat, rugRows]);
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
      {/* Walk prototype: wires on the back wall and the end wall, for the paintings that hang there. */}
      {isClosed && (
        <>
          <mesh position={[(PARTITION_X + WALL_END_X) / 2, WIRE_Y, BACK_WALL_Z - 0.06]}>
            <boxGeometry args={[WALL_END_X - PARTITION_X, 0.008, 0.008]} />
            <meshBasicMaterial color={WIRE_COLOR} />
          </mesh>
          <mesh position={[WALL_END_X - 0.06, WIRE_Y, (WALL_Z + BACK_WALL_Z) / 2]}>
            <boxGeometry args={[0.008, 0.008, BACK_WALL_Z - WALL_Z]} />
            <meshBasicMaterial color={WIRE_COLOR} />
          </mesh>
        </>
      )}

      {/* The partition between Luke's room and the gallery. */}
      {isClosed ? (
        <ClosedRoom />
      ) : (
        <mesh position={[PARTITION_X, FLOOR_Y + WALL_HEIGHT / 2, WALL_Z + PARTITION_DEPTH / 2]}>
          <boxGeometry args={[PARTITION_THICKNESS, WALL_HEIGHT, PARTITION_DEPTH]} />
          <meshStandardMaterial color={PARTITION_COLOR} roughness={1} />
        </mesh>
      )}

      {/* His chalk drawings sit between the home page's paintings; the walk's wall is full of paintings instead. */}
      {!isClosed &&
        wallMarks.map(([file, x, y, height, tilt], index) => (
          <WallMark key={index} file={file} x={x} y={y} height={height} tilt={tilt} />
        ))}

      <mesh position={[wallCenterX, FLOOR_Y, WALL_Z + 6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[WALL_WIDTH, 12]} />
        <meshBasicMaterial color={FLOOR_COLOR} />
      </mesh>
      {isClosed ? (
        <>
          <mesh
            position={[PARTITION_X + galleryWidth / 2, FLOOR_Y + 0.005, WALL_Z + rugDepth / 2]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[galleryWidth, rugDepth]} />
            <meshBasicMaterial map={tiledRug} color={tokens.color.dark["text-muted"].hex} toneMapped={false} />
          </mesh>
          <mesh
            position={[WALL_START_X + lukeRoomWidth / 2, FLOOR_Y + 0.005, WALL_Z + rugDepth / 2]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[lukeRoomWidth, rugDepth]} />
            <meshBasicMaterial map={concrete} color={tokens.color.dark["text-muted"].hex} toneMapped={false} />
          </mesh>
        </>
      ) : (
        <mesh position={[wallCenterX, FLOOR_Y + 0.005, WALL_Z + RUG_DEPTH / 2 + 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[WALL_WIDTH, RUG_DEPTH]} />
          <meshBasicMaterial map={tiledRug} color={tokens.color.dark["text-muted"].hex} toneMapped={false} />
        </mesh>
      )}
      <mesh position={[0, FLOOR_Y + 0.01, 0.6]} rotation={[-Math.PI / 2, 0, 0]} visible={!isClosed}>
        <planeGeometry args={[4, 3]} />
        <meshBasicMaterial map={poolTexture} transparent opacity={0.35} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}
