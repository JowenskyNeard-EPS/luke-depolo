import { ImageBitmapLoader, Loader, SRGBColorSpace, Texture } from "three";

// Loads a texture baked in Blender for a glTF model: sRGB, and not flipped (glTF UVs start at the top).
// The image is decoded off the main thread (ImageBitmap), so the big baked textures never freeze the page.
export class BakedTextureLoader extends Loader<Texture> {
  load(
    url: string,
    onLoad: (texture: Texture) => void,
    onProgress?: (event: ProgressEvent) => void,
    onError?: (error: unknown) => void,
  ) {
    const bitmapLoader = new ImageBitmapLoader(this.manager);
    bitmapLoader.setOptions({ imageOrientation: "none", premultiplyAlpha: "none" });
    bitmapLoader.setPath(this.path);
    bitmapLoader.load(
      url,
      (bitmap) => {
        const texture = new Texture(bitmap);
        texture.flipY = false;
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = 8;
        texture.needsUpdate = true;
        onLoad(texture);
      },
      onProgress,
      onError,
    );
  }
}
