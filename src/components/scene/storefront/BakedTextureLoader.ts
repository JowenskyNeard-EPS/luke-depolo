import { SRGBColorSpace, TextureLoader } from "three";

// Loads a texture baked in Blender for a glTF model: sRGB, and not flipped (glTF UVs start at the top).
export class BakedTextureLoader extends TextureLoader {
  load(...[url, onLoad, onProgress, onError]: Parameters<TextureLoader["load"]>): ReturnType<TextureLoader["load"]> {
    return super.load(
      url,
      (texture) => {
        texture.colorSpace = SRGBColorSpace;
        texture.flipY = false;
        texture.anisotropy = 8;
        onLoad?.(texture);
      },
      onProgress,
      onError,
    );
  }
}
