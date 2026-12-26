"use client";

import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { tokens } from "@/styles/tokens";
import { SrgbTextureLoader } from "../SrgbTextureLoader";
import { createPoolTexture, paintStuccoGrain } from "../studio/wallTexture";
import { FLOOR_Y, WALL_Z } from "../studio/studioLayout";
import { LUKE_ROOM_X } from "./walkLayout";

// public/scene/luke-screen.webp: 1480 x 800, black and white, Luke against a pale, soft background.
const IMAGE_WIDTH = 1480;
const IMAGE_HEIGHT = 800;
export const SCREEN_WIDTH = 4.0;
export const SCREEN_HEIGHT = SCREEN_WIDTH * (IMAGE_HEIGHT / IMAGE_WIDTH);
export const SCREEN_CENTER_Y = FLOOR_Y + 0.9 + SCREEN_HEIGHT / 2; // at eye level on the wall, like a projection
const SCREEN_GLOW = tokens.color.dark["scene-light"].hex;
const WALL_SHOWING_THROUGH = 0.14; // a projector can't make the wall darker than it is, so the blacks stay grey

// Paints the picture the way a projector puts it on a wall: the darkest parts lifted to the wall's own grey,
// and the wall's grain showing through the whole image. The edges stay sharp, like a focused lens.
function createProjectionTexture(image: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = IMAGE_WIDTH;
  canvas.height = IMAGE_HEIGHT;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = tokens.color.dark["text-muted"].hex;
    context.fillRect(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);
    context.globalAlpha = 1 - WALL_SHOWING_THROUGH;
    context.drawImage(image, 0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);
    context.globalAlpha = 1;
    paintStuccoGrain(context, IMAGE_WIDTH, IMAGE_HEIGHT, 0.12);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

// Luke's room: his picture projected onto the wall, the room's only light, with a soft spill around it.
export function LukeScreen() {
  const photo = useLoader(SrgbTextureLoader, "/scene/luke-screen.webp");
  const projection = useMemo(() => createProjectionTexture(photo.image as HTMLImageElement), [photo]);
  const glow = useMemo(() => createPoolTexture(SCREEN_GLOW), []);
  useEffect(
    () => () => {
      projection.dispose();
      glow.dispose();
    },
    [projection, glow],
  );

  return (
    <>
      <mesh position={[LUKE_ROOM_X, SCREEN_CENTER_Y, WALL_Z + 0.03]}>
        <planeGeometry args={[SCREEN_WIDTH, SCREEN_HEIGHT]} />
        <meshBasicMaterial map={projection} toneMapped={false} />
      </mesh>
      {/* The projector's light spilling onto the wall around the picture. */}
      <mesh position={[LUKE_ROOM_X, SCREEN_CENTER_Y, WALL_Z + 0.02]}>
        <planeGeometry args={[SCREEN_WIDTH * 1.6, SCREEN_HEIGHT * 2]} />
        <meshBasicMaterial map={glow} transparent opacity={0.18} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* And reflected faintly on the concrete floor. */}
      <mesh position={[LUKE_ROOM_X, FLOOR_Y + 0.012, WALL_Z + 1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[SCREEN_WIDTH * 1.2, 3.2]} />
        <meshBasicMaterial map={glow} transparent opacity={0.08} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}
