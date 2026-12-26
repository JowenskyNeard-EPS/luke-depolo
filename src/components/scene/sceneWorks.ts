import { works, type Work } from "@/content/works";

// The 12 paintings that float around Luke in the opening scene.
// Their textures are smaller copies in public/scene/frames/ (longest side 768 px).
const SCENE_SLUGS = [
  "larger-than-death",
  "soul-snatcher",
  "self-portrait-with-friend",
  "polar-bear-skull",
  "losing-sight",
  "me-time",
  "under-the-moon-i-feel-as-one",
  "mourning",
  "portrait-of-tony",
  "a-night-sky",
  "handling-business",
  "lost-at-sea",
];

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

export const sceneWorks: SceneWork[] = SCENE_SLUGS.map((slug) => {
  const work = works.find((candidate) => candidate.slug === slug);
  if (!work) throw new Error(`Scene work "${slug}" is not in works.json.`);
  return toSceneWork(work);
});
