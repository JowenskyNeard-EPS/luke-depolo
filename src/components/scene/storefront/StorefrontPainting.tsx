"use client";

import { useLoader } from "@react-three/fiber";
import { tokens } from "@/styles/tokens";
import { SrgbTextureLoader } from "../SrgbTextureLoader";
import { PAINTING_HEIGHT, type StorefrontPainting as Painting } from "./storefrontLayout";

const LIGHT_COLOR = tokens.color.dark["scene-light"].hex;

// One of Luke's paintings, flat on the gallery wall where Blender hung it. The light pool around it is baked
// into the wall; the painting itself loads after the room, so it never holds up the first view.
export function StorefrontPainting({ painting, onSelect }: { painting: Painting; onSelect: () => void }) {
  const texture = useLoader(SrgbTextureLoader, painting.sceneWork.textureUrl);
  const width = PAINTING_HEIGHT * painting.sceneWork.aspectRatio;
  const [x, y, z] = painting.position;
  const [nx, nz] = painting.normal;
  return (
    <mesh
      position={[x + nx * 0.02, y, z + nz * 0.02]}
      rotation={[0, Math.atan2(nx, nz), 0]}
      onClick={(event) => {
        event.stopPropagation();
        if (event.delta > 6) return;
        onSelect();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "auto")}
    >
      <planeGeometry args={[width, PAINTING_HEIGHT]} />
      <meshBasicMaterial map={texture} color={LIGHT_COLOR} toneMapped={false} />
    </mesh>
  );
}
