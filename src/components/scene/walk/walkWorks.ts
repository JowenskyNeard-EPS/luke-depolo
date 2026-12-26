import { works } from "@/content/works";
import { sceneWorks, toSceneWork, type SceneWork } from "../sceneWorks";
import { BACK_WALL_Z, PAINTING_HEIGHT, PARTITION_X, WALL_END_X, WALL_Z } from "../studio/studioLayout";

// The gallery of the walk: paintings on the two long walls and the far end wall, as many as fit,
// each at its own width, with an even gap.
const GAP = 1.0;
const CORNER_MARGIN = 1.2;

// Order: the home page's 12 first, then his other original paintings (newest first), then his master copies.
const homeSlugs = new Set(sceneWorks.map(({ work }) => work.slug));
const otherPaintings = works
  .filter((work) => work.category === "painting" && !homeSlugs.has(work.slug))
  .sort((a, b) => Number(a.isCopy) - Number(b.isCopy) || (b.year ?? 0) - (a.year ?? 0));
const candidates = [...sceneWorks, ...otherPaintings.map(toSceneWork)];

export type Wall = "main" | "back" | "end";
// `along` is the painting's center along its wall: x on the main and back walls, z on the end wall.
export type PlacedWork = { sceneWork: SceneWork; along: number; wall: Wall };

// Where each wall has room for paintings, from one end to the other.
const wallSpans: Record<Wall, [number, number]> = {
  main: [PARTITION_X + CORNER_MARGIN, WALL_END_X - CORNER_MARGIN],
  back: [PARTITION_X + CORNER_MARGIN, WALL_END_X - CORNER_MARGIN],
  end: [WALL_Z + CORNER_MARGIN, BACK_WALL_Z - CORNER_MARGIN],
};

// Fills one wall with the next candidates that fit. A painting too wide for the space left is skipped and
// stays in the queue for the next wall. Then the leftover space is shared out between the gaps, so each row
// runs evenly from one corner to the other with no empty stretch at the end.
function fillWall(wall: Wall, queue: SceneWork[]): PlacedWork[] {
  const [start, end] = wallSpans[wall];
  const chosen: SceneWork[] = [];
  let usedWidth = 0;
  for (let index = 0; index < queue.length; ) {
    const width = PAINTING_HEIGHT * queue[index].aspectRatio;
    const gapBefore = chosen.length > 0 ? GAP : 0;
    if (usedWidth + gapBefore + width <= end - start) {
      chosen.push(queue.splice(index, 1)[0]);
      usedWidth += gapBefore + width;
    } else {
      index += 1;
    }
  }
  const leftover = end - start - usedWidth;
  const gap = chosen.length > 1 ? GAP + leftover / (chosen.length - 1) : 0;
  let edge = chosen.length > 1 ? start : start + leftover / 2;
  return chosen.map((sceneWork) => {
    const width = PAINTING_HEIGHT * sceneWork.aspectRatio;
    const placed = { sceneWork, along: edge + width / 2, wall };
    edge += width + gap;
    return placed;
  });
}

const queue = [...candidates];
const mainWall = fillWall("main", queue);
const endWall = fillWall("end", queue);
// The tour goes down the main wall, across the end wall, and back along the back wall toward the door.
const backWall = fillWall("back", queue).reverse();

export const walkPaintings: PlacedWork[] = [...mainWall, ...endWall, ...backWall];
export const mainWallXs = mainWall.map(({ along }) => along);
export const WALK_WORKS = walkPaintings.map(({ sceneWork }) => sceneWork.work);
