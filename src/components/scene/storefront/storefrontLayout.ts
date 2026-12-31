import { MathUtils } from "three";
import { works, type Work } from "@/content/works";
import { toSceneWork, type SceneWork } from "../sceneWorks";

// The storefront scene, exported from Blender (luke-images/storefront/storefront.blend) in three.js axes:
// x to the right, y up, z toward the street. The shop front is at z = 0.35; the street is in front (z > 0),
// the gallery behind (z < 0). Metres.

export type Point = [number, number]; // x, z

// The opening still was rendered from here (Blender camera: 36 mm lens, lens shift 0.075 up).
export const STILL_CAMERA = { position: [0.15, 1.7, 12.5] as const, horizontalFov: 53.13, shiftY: 0.075 };
export const EYE_HEIGHT = 1.7;
const BODY = 0.3; // how close you can get to a wall

// Where you can stand: the street, the open doorway, the front room, the hole broken through its back wall
// and the room behind it.
// The door leaf, swung out onto the sidewalk, and the cast-iron column are in the way.
type Area = { minX: number; maxX: number; minZ: number; maxZ: number };
const STREET: Area = { minX: -6.2, maxX: 6.2, minZ: 0.75, maxZ: STILL_CAMERA.position[2] };
const DOORWAY: Area = { minX: -3.85, maxX: -3.05, minZ: -0.7, maxZ: 1.0 };
const FRONT_ROOM: Area = { minX: -4.9 + BODY, maxX: 5.2 - BODY, minZ: -6.7 + BODY, maxZ: -0.4 };
// The hole is rough, so its walkable part is kept inside the narrowest point of its broken edge.
const BACK_OPENING: Area = { minX: 0.75, maxX: 2.45, minZ: -7.6, maxZ: -6.3 };
const BACK_ROOM: Area = { minX: -1.8 + BODY, maxX: 5.2 - BODY, minZ: -12.5 + BODY, maxZ: -7.15 - BODY };
const WALKABLE = [STREET, DOORWAY, FRONT_ROOM, BACK_OPENING, BACK_ROOM];
const DOOR_LEAF: Area = { minX: -4.5, maxX: -3.9, minZ: 0, maxZ: 1.6 };
const COLUMN = { x: -1.18, z: -0.55, radius: 0.2 + BODY };
const FACADE_Z = 0.35;

function isInside(area: Area, x: number, z: number) {
  return x >= area.minX && x <= area.maxX && z >= area.minZ && z <= area.maxZ;
}

export function isInsideGallery(z: number) {
  return z < FACADE_Z;
}

// Can you stand here? While the gallery is not ready, the doorway stays closed to you.
export function canStand(x: number, z: number, isEntryOpen: boolean) {
  if (isInside(DOOR_LEAF, x, z)) return false;
  if (Math.abs(x - STILL_CAMERA.position[0]) > streetHalfWidth(z)) return false;
  if (Math.hypot(x - COLUMN.x, z - COLUMN.z) < COLUMN.radius) return false;
  if (!isEntryOpen && z < FACADE_Z + 0.3) return false;
  return WALKABLE.some((area) => isInside(area, x, z));
}

// The street is only the shop front and its sidewalk: past them there is nothing built. So the farther you stand
// from the shop, the closer to its middle you must stay, to keep the empty night out of the sides of the view.
const NEAR_STREET_Z = 3.5;
function streetHalfWidth(z: number) {
  const distance = MathUtils.clamp((z - NEAR_STREET_Z) / (STILL_CAMERA.position[2] - NEAR_STREET_Z), 0, 1);
  return MathUtils.lerp(6.2, 0.3, distance);
}

// A step, or as much of it as you can take: sliding along walls instead of stopping dead.
export function step(fromX: number, fromZ: number, toX: number, toZ: number, isEntryOpen: boolean): Point {
  if (canStand(toX, toZ, isEntryOpen)) return [toX, toZ];
  if (canStand(toX, fromZ, isEntryOpen)) return [toX, fromZ];
  if (canStand(fromX, toZ, isEntryOpen)) return [fromX, toZ];
  return [fromX, fromZ];
}

// Near the doorway, walking at it guides you to its middle, so you go through without aiming.
export const DOOR_CENTER_X = (DOORWAY.minX + DOORWAY.maxX) / 2;
export function isNearDoorway(x: number, z: number) {
  return Math.abs(x - DOOR_CENTER_X) < 1.4 && Math.abs(z - FACADE_Z) < 1.8;
}

// The paintings, as Blender hung them: centre, the way they face, size.
type Placement = { slug: string; position: [number, number, number]; normal: [number, number]; width: number };
const placements: Placement[] = [
  // front room, left wall, from the window to the back
  { slug: "polar-bear-skull", position: [-4.89, 1.75, -1.561], normal: [1, 0], width: 1.522 },
  { slug: "losing-sight", position: [-4.89, 1.75, -3.835], normal: [1, 0], width: 0.973 },
  { slug: "under-the-moon-i-feel-as-one", position: [-4.89, 1.75, -5.824], normal: [1, 0], width: 0.952 },
  // back wall, left of the hole
  { slug: "larger-than-death", position: [-4.186, 1.75, -6.69], normal: [0, 1], width: 0.629 },
  { slug: "soul-snatcher", position: [-2.402, 1.75, -6.69], normal: [0, 1], width: 0.948 },
  { slug: "stranded", position: [-0.616, 1.75, -6.69], normal: [0, 1], width: 0.633 },
  // back room, left wall, going in
  { slug: "a-night-sky", position: [-1.79, 1.7, -8.596], normal: [1, 0], width: 1.592 },
  { slug: "handling-business", position: [-1.79, 1.7, -11.544], normal: [1, 0], width: 0.912 },
  // back room, end wall, left to right
  { slug: "lost-at-sea", position: [-0.699, 1.7, -12.49], normal: [0, 1], width: 1.002 },
  { slug: "central-park-nyc", position: [1.351, 1.7, -12.49], normal: [0, 1], width: 0.969 },
  { slug: "end-of-sunset", position: [3.75, 1.7, -12.49], normal: [0, 1], width: 1.7 },
  // back room, right wall, coming back
  { slug: "portrait-of-rich", position: [5.19, 1.7, -11.547], normal: [-1, 0], width: 0.905 },
  { slug: "violet", position: [5.19, 1.7, -8.656], normal: [-1, 0], width: 1.711 },
  // back wall, right of the hole
  { slug: "self-portrait-with-friend", position: [4.15, 1.75, -6.69], normal: [0, 1], width: 1.258 },
  // front room, right wall, back toward the window
  { slug: "portrait-of-tony", position: [5.19, 1.75, -5.873], normal: [-1, 0], width: 0.854 },
  { slug: "mourning", position: [5.19, 1.75, -3.889], normal: [-1, 0], width: 0.977 },
  { slug: "me-time", position: [5.19, 1.75, -1.566], normal: [-1, 0], width: 1.533 },
];

export type StorefrontPainting = Placement & { sceneWork: SceneWork };
export const storefrontPaintings: StorefrontPainting[] = placements.map((placement) => {
  const work = works.find((candidate) => candidate.slug === placement.slug);
  if (!work) throw new Error(`Storefront painting "${placement.slug}" is not in works.json.`);
  return { ...placement, sceneWork: toSceneWork(work) };
});
export const STOREFRONT_WORKS: Work[] = storefrontPaintings.map(({ sceneWork }) => sceneWork.work);
export const PAINTING_HEIGHT = 1.25;

// Stops: 0 is the street in front of the shop, then each painting in the tour order above.
const STAND_DISTANCE = 2.2;
const STREET_STOP: Point = [STILL_CAMERA.position[0], STILL_CAMERA.position[2]];
export const LAST_STOP = storefrontPaintings.length;

export function standPoint(stop: number): Point {
  if (stop === 0) return STREET_STOP;
  const { position, normal } = storefrontPaintings[stop - 1];
  return [position[0] + normal[0] * STAND_DISTANCE, position[2] + normal[1] * STAND_DISTANCE];
}

// The way to face at a stop: at the street, the shop; at a painting, the painting.
export function facingYaw(stop: number) {
  if (stop === 0) return 0;
  const [nx, nz] = storefrontPaintings[stop - 1].normal;
  return Math.atan2(nx, nz);
}

export function nearestStop(x: number, z: number) {
  if (!isInsideGallery(z)) return 0;
  let nearest = 1;
  let nearestDistance = Infinity;
  for (let stop = 1; stop <= LAST_STOP; stop += 1) {
    const [standX, standZ] = standPoint(stop);
    const distance = Math.hypot(standX - x, standZ - z);
    if (distance < nearestDistance) [nearest, nearestDistance] = [stop, distance];
  }
  return nearest;
}

// A route that goes through the door and the hole in the back wall when it has to.
type Zone = "street" | "front" | "back";
function zoneOf([, z]: Point): Zone {
  if (z >= FACADE_Z) return "street";
  return z > -6.9 ? "front" : "back";
}
const ZONE_ORDER: Zone[] = ["street", "front", "back"];
const PASSAGES: Record<string, Point[]> = {
  "street>front": [
    [DOOR_CENTER_X, 1.8],
    [DOOR_CENTER_X, -1.3],
  ],
  "front>back": [
    [1.6, -5.6],
    [1.6, -8.2],
  ],
};
export function routeBetween(from: Point, to: Point): Point[] {
  const fromIndex = ZONE_ORDER.indexOf(zoneOf(from));
  const toIndex = ZONE_ORDER.indexOf(zoneOf(to));
  const points: Point[] = [];
  const direction = Math.sign(toIndex - fromIndex);
  for (let index = fromIndex; index !== toIndex; index += direction) {
    const lower = ZONE_ORDER[Math.min(index, index + direction)];
    const upper = ZONE_ORDER[Math.max(index, index + direction)];
    const passage = PASSAGES[`${lower}>${upper}`];
    points.push(...(direction > 0 ? passage : [...passage].reverse()));
  }
  points.push(to);
  return points;
}
