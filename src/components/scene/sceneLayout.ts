// Where the camera and the frames sit, for narrow (phone) and wide screens.
// Each frame is placed by where it should appear on screen: [screenX, screenY, depth].
// Screen units are measured from the center of the view, at the plane Luke stands
// on (z = 0). A frame deeper in the scene is pushed out so it keeps its spot.
// Luke is about 1.8 wide and 3.4 tall at the center. No frame sits in front of him
// or behind his body, and frames do not overlap.

export type FramePosition = [number, number, number];
type ScreenSpot = [screenX: number, screenY: number, depth: number];

export type SceneLayout = {
  cameraDistance: number;
  framePositions: FramePosition[];
};

export const CAMERA_HEIGHT = 0.3;
const HALF_FIELD_OF_VIEW_TANGENT = Math.tan((40 / 2) * (Math.PI / 180)); // camera fov is 40°

function placeOnScreen(spots: ScreenSpot[], cameraDistance: number): FramePosition[] {
  return spots.map(([screenX, screenY, depth]) => {
    const scale = (cameraDistance - depth) / cameraDistance;
    return [screenX * scale, CAMERA_HEIGHT + screenY * scale, depth];
  });
}

// Phone, portrait: 8 frames. Visible area at Luke's plane: about 3.2 wide, 6.9 tall.
// Two above him, two on each side, two below.
const NARROW_CAMERA_DISTANCE = 9.5;
const NARROW_SPOTS: ScreenSpot[] = [
  [-0.8, 2.45, -2],
  [0.85, 2.55, -3],
  [-1.5, 0.9, -3],
  [1.5, 1.1, -3.5],
  [-1.5, -1.35, -3.5],
  [1.5, -0.8, -3],
  [-0.8, -2.55, -2],
  [0.85, -2.5, -2.5],
];

// Laptop and wider: 12 frames, two loose columns on each side of Luke.
// The spots fit in a band 4.4 wide on each side and 1.9 tall above and below.
const WIDE_SPOTS: ScreenSpot[] = [
  [-2.4, 1.3, -1.2],
  [-2.5, 0, -0.6],
  [-2.4, -1.35, -1.5],
  [-3.8, 0.7, -3],
  [-3.8, -0.7, -2.6],
  [-3.3, 1.85, -5],
  [2.4, 1.25, -1],
  [2.5, -0.05, -1.6],
  [2.4, -1.3, -0.8],
  [3.8, 0.75, -2.8],
  [3.8, -0.75, -3.2],
  [3.3, -1.85, -5],
];
const WIDE_HALF_WIDTH_NEEDED = 4.4;
const WIDE_MINIMUM_CAMERA_DISTANCE = 7;

const NARROW_MAXIMUM_ASPECT = 0.8;

export function layoutForAspectRatio(aspectRatio: number): SceneLayout {
  if (aspectRatio < NARROW_MAXIMUM_ASPECT) {
    return {
      cameraDistance: NARROW_CAMERA_DISTANCE,
      framePositions: placeOnScreen(NARROW_SPOTS, NARROW_CAMERA_DISTANCE),
    };
  }
  // On narrower wide screens (tablets, small windows) the camera moves back until the frames fit.
  const distanceToFit = WIDE_HALF_WIDTH_NEEDED / (HALF_FIELD_OF_VIEW_TANGENT * aspectRatio);
  const cameraDistance = Math.max(WIDE_MINIMUM_CAMERA_DISTANCE, distanceToFit);
  return { cameraDistance, framePositions: placeOnScreen(WIDE_SPOTS, cameraDistance) };
}
