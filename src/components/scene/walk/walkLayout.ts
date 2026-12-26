import {
  BACK_WALL_Z,
  DOOR_CENTER_Z,
  DOOR_FAR_Z,
  DOOR_NEAR_Z,
  PARTITION_X,
  WALL_END_X,
  WALL_START_X,
  WALL_Z,
} from "../studio/studioLayout";
import { walkPaintings, type Wall } from "./walkWorks";

// First-person walk: where you can stand and where you stop in front of each work.
export const EYE_HEIGHT = 0.35;
// Luke's room: his picture stands on the floor in the middle of its far wall, like a projection.
export const LUKE_ROOM_X = (WALL_START_X + PARTITION_X) / 2;
export const START_POSITION: [number, number] = [LUKE_ROOM_X, 7.7]; // x, z: against the back wall, far from the picture
const STAND_Z = 2.4; // in front of a painting on the main wall
const BACK_STAND_Z = BACK_WALL_Z - (STAND_Z - WALL_Z); // the same distance from the back wall
const LUKE_STAND_Z = 7.4; // far back, so the picture is small in a dark room
const END_STAND_X = WALL_END_X - (STAND_Z - WALL_Z); // the same distance from the end wall

// Stops: 0 is Luke's room, then each painting in the gallery: down the main wall, across the end wall,
// and back along the back wall.
export const walkStops: { along: number; wall: Wall }[] = [
  { along: LUKE_ROOM_X, wall: "main" },
  ...walkPaintings.map(({ along, wall }) => ({ along, wall })),
];
export const LAST_STOP = walkStops.length - 1;
const MARGIN = 0.7;

export const bounds = {
  minX: WALL_START_X + MARGIN,
  maxX: WALL_END_X - MARGIN,
  minZ: WALL_Z + 1.1,
  maxZ: BACK_WALL_Z - MARGIN,
};

// You can only cross the partition through the open doorway.
export const doorway = {
  x: PARTITION_X,
  nearZ: DOOR_NEAR_Z + 0.15,
  farZ: DOOR_FAR_Z - 0.15,
  centerZ: DOOR_CENTER_Z,
};
export const PARTITION_CLEARANCE = 0.35;

export type Point = [number, number]; // x, z

export function standPoint(stop: number): Point {
  const { along, wall } = walkStops[stop];
  if (stop === 0) return [along, LUKE_STAND_Z];
  if (wall === "end") return [END_STAND_X, along];
  return [along, wall === "main" ? STAND_Z : BACK_STAND_Z];
}

// Which way to face at a stop: 0 looks at the main wall, -PI/2 at the end wall, PI turns to the back wall.
export function facingYaw(stop: number) {
  const { wall } = walkStops[stop];
  if (wall === "end") return -Math.PI / 2;
  return wall === "back" ? Math.PI : 0;
}

export function isInLukesRoom(x: number) {
  return x < PARTITION_X;
}

// A route between two points that goes through the doorway when it crosses the partition.
export function routeBetween(from: Point, to: Point): Point[] {
  if (isInLukesRoom(from[0]) === isInLukesRoom(to[0])) return [to];
  const side = isInLukesRoom(from[0]) ? -1 : 1;
  return [[PARTITION_X + side * 0.8, DOOR_CENTER_Z], [PARTITION_X - side * 0.8, DOOR_CENTER_Z], to];
}

// The stop you are closest to: Luke's room is stop 0, then the painting whose standing spot is nearest.
export function nearestStop(x: number, z: number) {
  if (isInLukesRoom(x)) return 0;
  let nearest = 1;
  let nearestDistance = Infinity;
  for (let stop = 1; stop <= LAST_STOP; stop += 1) {
    const [standX, standZ] = standPoint(stop);
    const distance = Math.hypot(standX - x, standZ - z);
    if (distance < nearestDistance) [nearest, nearestDistance] = [stop, distance];
  }
  return nearest;
}
