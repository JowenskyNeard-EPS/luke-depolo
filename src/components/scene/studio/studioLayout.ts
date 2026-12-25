import { sceneWorks } from "../sceneWorks";

// One long wall. Luke sits at x = 0, the paintings follow to the right.
export const WALL_Z = -1;
export const FLOOR_Y = -1.9;
export const WALL_TOP_Y = 4.5;
export const PAINTING_HEIGHT = 1.3;
export const PAINTING_CENTER_Y = 0.55;
export const WIRE_Y = PAINTING_CENTER_Y + PAINTING_HEIGHT / 2 + 0.12;
export const LIGHT_Y = WIRE_Y + 0.45;
const FIRST_PAINTING_X = 3.4;
const PAINTING_SPACING = 3.0;

export const paintingXPositions = sceneWorks.map((_, index) => FIRST_PAINTING_X + index * PAINTING_SPACING);

// Stops along the wall: 0 is Luke, then one stop for each painting.
export const stopXPositions = [0, ...paintingXPositions];

export const WALL_START_X = -6;
export const WALL_END_X = paintingXPositions[paintingXPositions.length - 1] + 6;
export const WALL_WIDTH = WALL_END_X - WALL_START_X;
export const WALL_HEIGHT = WALL_TOP_Y - FLOOR_Y;

// His chalk-inverted charcoal drawings, drawn on the wall between paintings: [file, x, y, height, tilt].
export const wallMarks: [string, number, number, number, number][] = [
  ["/scene/studio/mark-visiting-death.webp", -2.6, 1.2, 2.2, -0.05],
  ["/scene/studio/mark-angel.webp", paintingXPositions[2] + 1.5, 2.3, 1.3, 0.08],
  ["/scene/studio/mark-mind-over-matter.webp", paintingXPositions[5] + 1.5, -0.6, 1.4, -0.06],
  ["/scene/studio/mark-visiting-death.webp", paintingXPositions[8] + 1.5, 2.2, 1.2, 0.04],
  ["/scene/studio/mark-angel.webp", paintingXPositions[10] + 1.5, -0.4, 1.3, -0.1],
];
