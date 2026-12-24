import { SRGBColorSpace, TextureLoader } from "three";

// Loads a texture already set to sRGB, so paintings show their true colors.
// Setting colorSpace here avoids changing a value that useLoader returns.
export class SrgbTextureLoader extends TextureLoader {
  load(...[url, onLoad, onProgress, onError]: Parameters<TextureLoader["load"]>): ReturnType<TextureLoader["load"]> {
    return super.load(
      url,
      (texture) => {
        texture.colorSpace = SRGBColorSpace;
        onLoad?.(texture);
      },
      onProgress,
      onError,
    );
  }
}
