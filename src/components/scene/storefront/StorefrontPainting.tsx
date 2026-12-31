"use client";

import { useFrame, useLoader } from "@react-three/fiber";
import { useRef, useState } from "react";
import { Color, MathUtils, Vector3, type Mesh, type MeshBasicMaterial } from "three";
import { tokens } from "@/styles/tokens";
import { SrgbTextureLoader } from "../SrgbTextureLoader";
import { PAINTING_HEIGHT, type StorefrontPainting as Painting } from "./storefrontLayout";

const lookDirection = new Vector3(); // reused every frame
const LIGHT_COLOR = new Color(tokens.color.dark["scene-light"].hex);
const HOVER_COLOR = new Color(tokens.color.dark.text.hex);
// The paintings fade in one after another in tour order, as if hung down the walls.
const FADE_SECONDS = 0.8;
const STAGGER_SECONDS = 0.12;
// Walking up to a painting, or pointing at it, makes it grow a little and brighten, so it reads as something you can
// open. Near means within this many metres, with the painting in front of you.
const HIGHLIGHT_SCALE = 1.06;
const HIGHLIGHT_EASING = 6;
const NEAR_DISTANCE = 3;
const FACING_COSINE = 0.75;

type StorefrontPaintingProps = {
  painting: Painting;
  index: number;
  revealStartTime: number; // performance.now() when the paintings started to load
  isMotionAllowed: boolean;
  onSelect: () => void;
};

// One of Luke's paintings, flat on the gallery wall where Blender hung it. The light pool around it is baked
// into the wall; the painting itself loads after the room, so it never holds up the first view.
export function StorefrontPainting({
  painting,
  index,
  revealStartTime,
  isMotionAllowed,
  onSelect,
}: StorefrontPaintingProps) {
  const texture = useLoader(SrgbTextureLoader, painting.sceneWork.textureUrl);
  const meshRef = useRef<Mesh>(null);
  const materialRef = useRef<MeshBasicMaterial>(null);
  const isHoveredRef = useRef(false);
  const highlightRef = useRef(0);
  // Its turn in the row, or now if its image came in later than that.
  const [fadeStartTime] = useState(() => Math.max(performance.now(), revealStartTime + index * STAGGER_SECONDS * 1000));
  const width = PAINTING_HEIGHT * painting.sceneWork.aspectRatio;
  const [x, y, z] = painting.position;
  const [nx, nz] = painting.normal;

  useFrame((state, delta) => {
    const material = materialRef.current;
    const mesh = meshRef.current;
    if (!material || !mesh) return;
    const fade = isMotionAllowed
      ? MathUtils.smoothstep((performance.now() - fadeStartTime) / 1000 / FADE_SECONDS, 0, 1)
      : 1;
    const isFading = fade < 1;
    if (material.transparent !== isFading) {
      material.transparent = isFading;
      material.needsUpdate = true;
    }
    material.opacity = fade;
    const camera = state.camera;
    const toPaintingX = x - camera.position.x;
    const toPaintingZ = z - camera.position.z;
    const distance = Math.hypot(toPaintingX, toPaintingZ);
    camera.getWorldDirection(lookDirection);
    const facing = (lookDirection.x * toPaintingX + lookDirection.z * toPaintingZ) / Math.max(distance, 0.001);
    const isNear = distance < NEAR_DISTANCE && facing > FACING_COSINE;
    const highlightTarget = isHoveredRef.current || isNear ? 1 : 0;
    highlightRef.current = isMotionAllowed
      ? MathUtils.lerp(highlightRef.current, highlightTarget, 1 - Math.exp(-HIGHLIGHT_EASING * Math.min(delta, 0.1)))
      : highlightTarget;
    material.color.lerpColors(LIGHT_COLOR, HOVER_COLOR, highlightRef.current * 0.35);
    mesh.scale.setScalar(MathUtils.lerp(1, HIGHLIGHT_SCALE, highlightRef.current));
  });

  return (
    <mesh
      ref={meshRef}
      position={[x + nx * 0.02, y, z + nz * 0.02]}
      rotation={[0, Math.atan2(nx, nz), 0]}
      onClick={(event) => {
        event.stopPropagation();
        if (event.delta > 6) return;
        onSelect();
      }}
      onPointerOver={() => {
        isHoveredRef.current = true;
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        isHoveredRef.current = false;
        document.body.style.cursor = "auto";
      }}
    >
      <planeGeometry args={[width, PAINTING_HEIGHT]} />
      <meshBasicMaterial
        ref={materialRef}
        map={texture}
        color={LIGHT_COLOR}
        toneMapped={false}
        transparent
        opacity={0}
      />
    </mesh>
  );
}
