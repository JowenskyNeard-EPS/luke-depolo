"use client";

import { useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import { useRef } from "react";
import { Color, Group, MeshBasicMaterial, Vector3 } from "three";
import { tokens } from "@/styles/tokens";
import type { SceneWork } from "../sceneWorks";
import { SrgbTextureLoader } from "../SrgbTextureLoader";
import { LIGHT_Y, PAINTING_CENTER_Y, PAINTING_HEIGHT, WALL_Z, WIRE_Y } from "./studioLayout";

const CLIP_COLOR = tokens.color.dark["text-muted"].hex;
const FIXTURE_COLOR = tokens.color.dark["surface-raised"].hex;
const LIGHT_COLOR = tokens.color.dark["scene-light"].hex;

// Focus (prototype): paintings near the centre of the screen lift toward you and brighten.
const FOCUS_RANGE = 1.8; // world units from the camera's x
const FOCUS_LIFT = 0.3;
const FULL_LIGHT = new Color(LIGHT_COLOR);
const DIM_LIGHT = FULL_LIGHT.clone().multiplyScalar(0.55);

function smoothstep(value: number) {
  return value * value * (3 - 2 * value);
}

// Where the painting sits on screen, in CSS pixels, so the detail view can grow from it.
export type ScreenRect = { top: number; right: number; bottom: number; left: number };

type HangingPaintingProps = {
  sceneWork: SceneWork;
  x: number;
  swayOffset: number;
  isMotionAllowed: boolean;
  isFocusEnabled?: boolean;
  onSelect?: (screenRect: ScreenRect) => void;
};

// A painting with no frame, hanging from the wire by two clips, under a small picture light.
export function HangingPainting({
  sceneWork,
  x,
  swayOffset,
  isMotionAllowed,
  isFocusEnabled = false,
  onSelect,
}: HangingPaintingProps) {
  const texture = useLoader(SrgbTextureLoader, sceneWork.textureUrl);
  const swing = useRef<Group>(null);
  const paintingMaterial = useRef<MeshBasicMaterial>(null);
  const { camera, gl } = useThree();
  const width = PAINTING_HEIGHT * sceneWork.aspectRatio;
  const clipOffset = width * 0.32;

  useFrame((state) => {
    if (!swing.current) return;
    if (isFocusEnabled) {
      const focus = smoothstep(Math.max(0, 1 - Math.abs(state.camera.position.x - x) / FOCUS_RANGE));
      swing.current.position.z = focus * FOCUS_LIFT;
      paintingMaterial.current?.color.copy(DIM_LIGHT).lerp(FULL_LIGHT, focus);
    }
    if (!isMotionAllowed) return;
    swing.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.6 + swayOffset) * 0.012;
  });

  function handleClick(event: ThreeEvent<MouseEvent>) {
    if (!onSelect) return;
    event.stopPropagation();
    const canvasBox = gl.domElement.getBoundingClientRect();
    const corners = [
      [-width / 2, PAINTING_HEIGHT / 2],
      [width / 2, -PAINTING_HEIGHT / 2],
    ].map(([cornerX, cornerY]) =>
      new Vector3(cornerX, cornerY, 0).applyMatrix4(event.object.matrixWorld).project(camera),
    );
    const toPixelsX = (ndcX: number) => canvasBox.left + ((ndcX + 1) / 2) * canvasBox.width;
    const toPixelsY = (ndcY: number) => canvasBox.top + ((1 - ndcY) / 2) * canvasBox.height;
    const left = toPixelsX(corners[0].x);
    const top = toPixelsY(corners[0].y);
    onSelect({
      top,
      left,
      right: window.innerWidth - toPixelsX(corners[1].x),
      bottom: window.innerHeight - toPixelsY(corners[1].y),
    });
  }

  return (
    <group position={[x, 0, WALL_Z + 0.05]}>
      {/* Picture light above the painting */}
      <mesh position={[0, LIGHT_Y, 0.08]}>
        <boxGeometry args={[0.7, 0.05, 0.1]} />
        <meshBasicMaterial color={FIXTURE_COLOR} />
      </mesh>
      <mesh position={[0, LIGHT_Y - 0.03, 0.12]}>
        <boxGeometry args={[0.6, 0.012, 0.02]} />
        <meshBasicMaterial color={LIGHT_COLOR} />
      </mesh>

      {/* The painting swings a little from the wire */}
      <group ref={swing} position={[0, WIRE_Y, 0]}>
        {[-clipOffset, clipOffset].map((clipX) => (
          <mesh key={clipX} position={[clipX, -0.06, 0.02]}>
            <boxGeometry args={[0.04, 0.14, 0.02]} />
            <meshBasicMaterial color={CLIP_COLOR} />
          </mesh>
        ))}
        <mesh
          position={[0, PAINTING_CENTER_Y - WIRE_Y, 0.01]}
          onClick={onSelect ? handleClick : undefined}
          onPointerOver={onSelect ? () => (document.body.style.cursor = "pointer") : undefined}
          onPointerOut={onSelect ? () => (document.body.style.cursor = "auto") : undefined}
        >
          <planeGeometry args={[width, PAINTING_HEIGHT]} />
          <meshBasicMaterial ref={paintingMaterial} map={texture} color={LIGHT_COLOR} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
