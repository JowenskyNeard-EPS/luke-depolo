import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { tokens } from "@/styles/tokens";
import { LIGHT_Y, WALL_HEIGHT, WALL_START_X, WALL_TOP_Y, WALL_WIDTH, paintingXPositions } from "./studioLayout";

const PIXELS_PER_UNIT = 64;
const WALL_COLOR = tokens.color.dark.wall.hex;
const LIGHT_COLOR = tokens.color.dark["scene-light"].hex;
const GLOW_COLOR = tokens.color.dark["scene-glow"].hex;

// Rough dark plaster: the wall colour, thousands of faint light and dark specks, and grime running down.
// The same for every wall, so the whole room has one surface.
function paintPlaster(context: CanvasRenderingContext2D, width: number, height: number) {
  context.fillStyle = WALL_COLOR;
  context.fillRect(0, 0, width, height);
  const speckCount = Math.round(width * height * 0.015);
  for (let speck = 0; speck < speckCount; speck += 1) {
    const isLight = Math.random() > 0.5;
    context.fillStyle = isLight ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.06)";
    const size = Math.random() * 3 + 1;
    context.fillRect(Math.random() * width, Math.random() * height, size, size);
  }
  for (let streak = 0; streak < width / 40; streak += 1) {
    context.fillStyle = "rgba(0,0,0,0.05)";
    context.fillRect(Math.random() * width, Math.random() * height * 0.4, Math.random() * 6 + 2, height);
  }
}

// The wall is drawn once on a canvas: rough dark plaster, and the pools of light
// under each picture light painted in. Painted light costs nothing per frame.
type WallLight = {
  x: number;
  y: number;
  radius: number;
  color: string;
  strength: number;
};
type WallTextureOptions = { paintingXs?: number[]; extraLight?: WallLight };

export function createWallTexture({ paintingXs = paintingXPositions, extraLight }: WallTextureOptions = {}) {
  const width = Math.min(8192, Math.round(WALL_WIDTH * PIXELS_PER_UNIT));
  const height = Math.round(WALL_HEIGHT * PIXELS_PER_UNIT);
  const pixelsPerUnitX = width / WALL_WIDTH;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return new CanvasTexture(canvas);

  paintPlaster(context, width, height);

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

  // A pool of light under each picture light, and a warmer, wider one behind Luke (or the light given).
  for (const paintingX of paintingXs) paintPool(paintingX, LIGHT_Y - 1.1, 1.6, LIGHT_COLOR, 0.16);
  const glow = extraLight ?? {
    x: 0,
    y: 0.6,
    radius: 2.6,
    color: GLOW_COLOR,
    strength: 0.14,
  };
  paintPool(glow.x, glow.y, glow.radius, glow.color, glow.strength);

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

// Walk prototype: the same plaster as the main wall, as a tile for the side walls, back wall and partition.
// One tile covers PLASTER_TILE_SIZE x PLASTER_TILE_SIZE world units, at the main wall's pixel density.
export const PLASTER_TILE_SIZE = 8;
export function createPlasterTexture(repeatX: number, repeatY: number) {
  const size = PLASTER_TILE_SIZE * PIXELS_PER_UNIT;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) paintPlaster(context, size, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  return texture;
}

// Walk prototype: bare concrete for the floor of Luke's room. Grey and mottled.
export function createConcreteTexture(repeatX: number, repeatY: number) {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = WALL_COLOR;
    context.fillRect(0, 0, size, size);
    context.globalAlpha = 0.28;
    context.fillStyle = tokens.color.dark["text-muted"].hex;
    context.fillRect(0, 0, size, size);
    context.globalAlpha = 1;
    for (let blot = 0; blot < 260; blot += 1) {
      const radius = 10 + Math.random() * 50;
      const gradient = context.createRadialGradient(0, 0, 0, 0, 0, radius);
      gradient.addColorStop(0, Math.random() > 0.5 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.07)");
      gradient.addColorStop(1, "transparent");
      context.save();
      context.translate(Math.random() * size, Math.random() * size);
      context.fillStyle = gradient;
      context.fillRect(-radius, -radius, radius * 2, radius * 2);
      context.restore();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  return texture;
}

// Walk prototype: the walls and ceiling of Luke's room. Pale painted stucco: a fine, even grain and a soft mottle,
// like the wall in the reference that the projection falls on.
export function paintStuccoGrain(context: CanvasRenderingContext2D, width: number, height: number, strength: number) {
  const image = context.getImageData(0, 0, width, height);
  const pixels = image.data;
  for (let index = 0; index < pixels.length; index += 4) {
    const grain = 1 + (Math.random() - 0.5) * strength;
    pixels[index] *= grain;
    pixels[index + 1] *= grain;
    pixels[index + 2] *= grain;
  }
  context.putImageData(image, 0, 0);
}

export function createStuccoTexture(repeatX: number, repeatY: number) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = tokens.color.dark["text-muted"].hex;
    context.fillRect(0, 0, size, size);
    for (let blot = 0; blot < 40; blot += 1) {
      const radius = 20 + Math.random() * 60;
      const gradient = context.createRadialGradient(0, 0, 0, 0, 0, radius);
      gradient.addColorStop(0, Math.random() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.05)");
      gradient.addColorStop(1, "transparent");
      context.save();
      context.translate(Math.random() * size, Math.random() * size);
      context.fillStyle = gradient;
      context.fillRect(-radius, -radius, radius * 2, radius * 2);
      context.restore();
    }
    paintStuccoGrain(context, size, size, 0.22);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  return texture;
}
