import { sceneWorks } from "../sceneWorks";

// One long wall in two rooms. Luke's print hangs alone at x = 0; a partition with an opening
// separates his room from the gallery, where the paintings hang on the wire.
export const WALL_Z = -1;
export const FLOOR_Y = -1.9;
export const WALL_TOP_Y = 4.5;
export const PAINTING_HEIGHT = 1.3;
export const PAINTING_CENTER_Y = 0.55;
export const WIRE_Y = PAINTING_CENTER_Y + PAINTING_HEIGHT / 2 + 0.12;
export const LIGHT_Y = WIRE_Y + 0.45;
const FIRST_PAINTING_X = 3.4;

// The partition between Luke's room and the gallery: a wall that juts out from the main wall.
// The camera walks past its end, so it feels like going through a doorway into the next room.
export const PARTITION_X = 1.9;
export const PARTITION_DEPTH = 5.2; // from the main wall toward the camera
export const PARTITION_THICKNESS = 0.18;

// Walk prototype: the room closes at the back, and the partition reaches it, with a door in it.
export const BACK_WALL_Z = 8.5;
export const DOOR_CENTER_Z = 3.2; // in front of you as you turn right from Luke's print
export const DOOR_WIDTH = 2.0; // wide enough to walk through without aiming
export const DOOR_HEIGHT = 2.6;
export const DOOR_NEAR_Z = DOOR_CENTER_Z - DOOR_WIDTH / 2;
export const DOOR_FAR_Z = DOOR_CENTER_Z + DOOR_WIDTH / 2;

// Luke's photograph, mounted flat on the wall like a gallery print.
export const PRINT_HEIGHT = 2.6;
export const PRINT_WIDTH = PRINT_HEIGHT * (960 / 1200); // public/scene/luke-print.webp
export const PRINT_CENTER_Y = 0.2;
const PAINTING_SPACING = 3.0;

export const paintingXPositions = sceneWorks.map((_, index) => FIRST_PAINTING_X + index * PAINTING_SPACING);

// Stops along the wall: 0 is Luke's room, then one stop for each painting in the gallery.
export const stopXPositions = [0, ...paintingXPositions];

export const WALL_START_X = -6;
export const WALL_END_X = paintingXPositions[paintingXPositions.length - 1] + 6;
export const WALL_WIDTH = WALL_END_X - WALL_START_X;
export const WALL_HEIGHT = WALL_TOP_Y - FLOOR_Y;

// His chalk-inverted charcoal drawings, drawn on the gallery wall between paintings: [file, x, y, height, tilt].
export const wallMarks: [string, number, number, number, number][] = [
  ["/scene/studio/mark-angel.webp", paintingXPositions[2] + 1.5, 2.3, 1.3, 0.08],
  ["/scene/studio/mark-mind-over-matter.webp", paintingXPositions[5] + 1.5, -0.6, 1.4, -0.06],
  ["/scene/studio/mark-visiting-death.webp", paintingXPositions[8] + 1.5, 2.2, 1.2, 0.04],
  ["/scene/studio/mark-angel.webp", paintingXPositions[10] + 1.5, -0.4, 1.3, -0.1],
];
