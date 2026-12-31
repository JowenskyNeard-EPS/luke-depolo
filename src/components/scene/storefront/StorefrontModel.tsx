"use client";

import { useLoader } from "@react-three/fiber";
import { useMemo, useState } from "react";
import { Color, type Mesh, MeshBasicMaterial, MeshPhysicalMaterial } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { tokens } from "@/styles/tokens";
import { BakedTextureLoader } from "./BakedTextureLoader";

// The files carry a version in their names, so a new bake never shows up behind an old copy that a browser or a CDN still holds.
const MODEL_URL = "/scene/storefront/storefront-2.glb";
// Each baked part of the model has its own texture: the light from Blender (Cycles) is painted into it,
// so the browser only shows it and the street looks like the still.
const BAKED_PARTS = ["Facade", "Interior", "Ground", "Metal"] as const;
const TEXTURE_URLS = BAKED_PARTS.map((part) => `/scene/storefront/${part.toLowerCase()}-2.webp`);
// Phones and tablets get the interior at 2048 px instead of 4096: a quarter of the work to decode and upload,
// and still sharp at their screen size.
const TOUCH_TEXTURE_URLS = TEXTURE_URLS.map((url) => url.replace("interior-2.webp", "interior-2-2048.webp"));
const TOUCH_QUERY = "(pointer: coarse)";

// The shop front, the street and the two gallery rooms, exported from Blender with their light baked in.
export function StorefrontModel() {
  const gltf = useLoader(GLTFLoader, MODEL_URL);
  const [textureUrls] = useState(() => (window.matchMedia(TOUCH_QUERY).matches ? TOUCH_TEXTURE_URLS : TEXTURE_URLS));
  const textures = useLoader(BakedTextureLoader, textureUrls);

  const scene = useMemo(() => {
    const copy = gltf.scene.clone(true);
    const bakedByName = new Map(
      BAKED_PARTS.map((part, index) => [
        `Baked${part}`,
        new MeshBasicMaterial({ map: textures[index], toneMapped: false }),
      ]),
    );
    const glass = new MeshPhysicalMaterial({
      color: new Color(tokens.color.dark["text-muted"].hex),
      transparent: true,
      opacity: 0.12,
      roughness: 0.05,
      depthWrite: false,
    });
    const lettering = new MeshBasicMaterial({ color: tokens.color.dark.text.hex, toneMapped: false });
    const neighbours = new MeshBasicMaterial({ color: tokens.color.dark.background.hex });
    copy.traverse((object) => {
      const mesh = object as Mesh;
      if (!mesh.isMesh) return;
      const name = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material).name;
      mesh.material =
        bakedByName.get(name) ?? (name === "WindowGlass" ? glass : name === "WindowLettering" ? lettering : neighbours);
    });
    return copy;
  }, [gltf, textures]);

  return <primitive object={scene} />;
}
