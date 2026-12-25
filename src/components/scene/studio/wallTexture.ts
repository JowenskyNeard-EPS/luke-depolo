import { CanvasTexture, SRGBColorSpace } from "three";
import { tokens } from "@/styles/tokens";
import { LIGHT_Y, WALL_HEIGHT, WALL_START_X, WALL_TOP_Y, WALL_WIDTH, paintingXPositions } from "./studioLayout";

const PIXELS_PER_UNIT = 64;
const WALL_COLOR = tokens.color.dark.wall.hex;
const LIGHT_COLOR = tokens.color.dark["scene-light"].hex;
const GLOW_COLOR = tokens.color.dark["scene-glow"].hex;

// The wall is drawn once on a canvas: rough dark plaster, and the pools of light
// under each picture light painted in. Painted light costs nothing per frame.
export function createWallTexture() {
  const width = Math.min(8192, Math.round(WALL_WIDTH * PIXELS_PER_UNIT));
  const height = Math.round(WALL_HEIGHT * PIXELS_PER_UNIT);
  const pixelsPerUnitX = width / WALL_WIDTH;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return new CanvasTexture(canvas);

  context.fillStyle = WALL_COLOR;
  context.fillRect(0, 0, width, height);

  // Plaster: thousands of faint light and dark specks.
  for (let speck = 0; speck < width * 6; speck += 1) {
    const isLight = Math.random() > 0.5;
    context.fillStyle = isLight ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.06)";
    const size = Math.random() * 3 + 1;
    context.fillRect(Math.random() * width, Math.random() * height, size, size);
  }
  // Grime running down the wall.
  for (let streak = 0; streak < width / 40; streak += 1) {
    context.fillStyle = "rgba(0,0,0,0.05)";
    context.fillRect(Math.random() * width, Math.random() * height * 0.4, Math.random() * 6 + 2, height);
  }

  const toCanvasX = (worldX: number) => (worldX - WALL_START_X) * pixelsPerUnitX;
  const toCanvasY = (worldY: number) => (WALL_TOP_Y - worldY) * PIXELS_PER_UNIT;

  function paintPool(worldX: number, worldY: number, radiusUnits: number, color: string, strength: number) {
    const centerX = toCanvasX(worldX);
    const centerY = toCanvasY(worldY);
    const radius = radiusUnits * PIXELS_PER_UNIT;
    context!.save();
    context!.translate(centerX, centerY);
    context!.scale(1, 1.5);
    const gradient = context!.createRadialGradient(0, 0, 0, 0, 0, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    context!.globalAlpha = strength;
    context!.fillStyle = gradient;
    context!.fillRect(-radius, -radius, radius * 2, radius * 2);
    context!.restore();
  }

  // A pool of light under each picture light, and a warmer, wider one behind Luke.
  for (const paintingX of paintingXPositions) paintPool(paintingX, LIGHT_Y - 1.1, 1.6, LIGHT_COLOR, 0.16);
  paintPool(0, 0.6, 2.6, GLOW_COLOR, 0.14);

  // Skirting board shadow at the floor.
  const floorShadow = context.createLinearGradient(0, height - 40, 0, height);
  floorShadow.addColorStop(0, "transparent");
  floorShadow.addColorStop(1, "rgba(0,0,0,0.6)");
  context.fillStyle = floorShadow;
  context.fillRect(0, height - 40, width, 40);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

// A soft round pool of light for the floor.
export function createPoolTexture(color: string) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
