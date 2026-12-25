"use client";

import { useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { MathUtils, Mesh, Vector3 } from "three";
import { SrgbTextureLoader } from "./SrgbTextureLoader";

const FIGURE_HEIGHT = 3.4;
const FIGURE_ASPECT = 636 / 1182; // public/scene/luke.webp
const HOME_POSITION = new Vector3(0, -0.2, 0);
const LOOK_STRENGTH = { sideways: 0.15, upDown: 0.05 };
const LOOK_EASING = 1.5; // how fast he turns toward the pointer; lower is calmer
const SPRING_STIFFNESS = 18;
const SPRING_DAMPING = 0.86;
const FLOAT_HEIGHT = 0.06;
const FLOAT_SPEED = 0.8;

type LukeFigureProps = { isMotionAllowed: boolean };

export function LukeFigure({ isMotionAllowed }: LukeFigureProps) {
  const texture = useLoader(SrgbTextureLoader, "/scene/luke.webp");

  const figure = useRef<Mesh>(null);
  const velocity = useRef(new Vector3());
  const dragTarget = useRef(new Vector3());
  const [isDragging, setIsDragging] = useState(false);
  const { camera } = useThree();

  useEffect(() => {
    function stopDragging() {
      setIsDragging(false);
      document.body.style.cursor = "grab";
    }
    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);
    return () => {
      window.removeEventListener("pointerup", stopDragging);
      window.removeEventListener("pointercancel", stopDragging);
    };
  }, []);

  function startDragging(event: ThreeEvent<PointerEvent>) {
    if (!isMotionAllowed) return;
    event.stopPropagation();
    setIsDragging(true);
    document.body.style.cursor = "grabbing";
  }

  useFrame((state, delta) => {
    const mesh = figure.current;
    if (!mesh || !isMotionAllowed) return;
    const seconds = Math.min(delta, 1 / 30);

    // Where the pointer is on the plane of the figure (z = 0).
    const pointerOnPlane = new Vector3(state.pointer.x, state.pointer.y, 0.5).unproject(camera);
    const direction = pointerOnPlane.sub(camera.position).normalize();
    const distanceToPlane = -camera.position.z / direction.z;
    dragTarget.current.copy(camera.position).addScaledVector(direction, distanceToPlane);

    const floatOffset = Math.sin(state.clock.elapsedTime * FLOAT_SPEED) * FLOAT_HEIGHT;
    const target = isDragging
      ? dragTarget.current
      : new Vector3(HOME_POSITION.x, HOME_POSITION.y + floatOffset, HOME_POSITION.z);

    // A damped spring pulls the figure toward the target.
    const pull = target.clone().sub(mesh.position).multiplyScalar(SPRING_STIFFNESS * seconds);
    velocity.current.add(pull).multiplyScalar(SPRING_DAMPING);
    mesh.position.add(velocity.current.clone().multiplyScalar(seconds * 10));

    // He turns a little toward the pointer, and leans with the drag.
    const lookBlend = 1 - Math.exp(-LOOK_EASING * seconds);
    mesh.rotation.y = MathUtils.lerp(mesh.rotation.y, state.pointer.x * LOOK_STRENGTH.sideways, lookBlend);
    mesh.rotation.x = MathUtils.lerp(mesh.rotation.x, -state.pointer.y * LOOK_STRENGTH.upDown, lookBlend);
    mesh.rotation.z = MathUtils.lerp(mesh.rotation.z, -velocity.current.x * 0.04, 0.1);
  });

  return (
    <mesh
      ref={figure}
      position={HOME_POSITION}
      onPointerDown={startDragging}
      onPointerOver={() => (document.body.style.cursor = isMotionAllowed ? "grab" : "auto")}
      onPointerOut={() => !isDragging && (document.body.style.cursor = "auto")}
    >
      <planeGeometry args={[FIGURE_HEIGHT * FIGURE_ASPECT, FIGURE_HEIGHT]} />
      {/* Lit by the scene's lights, so he sits in the dark studio instead of glowing. */}
      <meshStandardMaterial map={texture} transparent alphaTest={0.02} roughness={1} metalness={0} />
    </mesh>
  );
}
