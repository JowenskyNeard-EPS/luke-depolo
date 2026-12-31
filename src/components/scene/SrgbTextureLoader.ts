import { ImageBitmapLoader, Loader, SRGBColorSpace, Texture } from "three";

// Loads a painting as an sRGB texture, so it shows its true colors. The image is decoded off the main thread
// (ImageBitmap), so loading the paintings never freezes the page. An ImageBitmap cannot be flipped on upload,
// so it is flipped while it is decoded.
export class SrgbTextureLoader extends Loader<Texture> {
  load(
    url: string,
    onLoad: (texture: Texture) => void,
    onProgress?: (event: ProgressEvent) => void,
    onError?: (error: unknown) => void,
  ) {
    const bitmapLoader = new ImageBitmapLoader(this.manager);
    bitmapLoader.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none" });
    bitmapLoader.setPath(this.path);
    bitmapLoader.load(
      url,
      (bitmap) => {
        const texture = new Texture(bitmap);
        texture.flipY = false;
        texture.colorSpace = SRGBColorSpace;
        texture.needsUpdate = true;
        onLoad(texture);
      },
      onProgress,
      onError,
    );
  }
}
