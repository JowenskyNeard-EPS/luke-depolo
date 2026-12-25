// Checks once whether this browser can create a WebGL context.
// Some browsers and test machines have WebGL turned off; three.js throws there.
let cachedSupport: boolean | null = null;

export function isWebglSupported() {
  if (cachedSupport === null) {
    try {
      const canvas = document.createElement("canvas");
      cachedSupport = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
    } catch {
      cachedSupport = false;
    }
  }
  return cachedSupport;
}
