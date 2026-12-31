import type { Work } from "@/content/works";

export type SceneWork = {
  work: Work;
  textureUrl: string;
  aspectRatio: number;
};

// Every painting has a smaller copy for the 3D scene in public/scene/frames/ (longest side 768 px).
export function toSceneWork(work: Work): SceneWork {
  return {
    work,
    textureUrl: `/scene/frames/${work.slug}.webp`,
    aspectRatio: work.image.width / work.image.height,
  };
}
