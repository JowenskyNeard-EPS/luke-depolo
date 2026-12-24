// Reads the pixel width and height from a JPEG file. No dependencies.
export function jpegDimensions(fileBytes) {
  if (fileBytes[0] !== 0xff || fileBytes[1] !== 0xd8) {
    throw new Error("Not a JPEG file.");
  }
  let offset = 2;
  while (offset < fileBytes.length) {
    if (fileBytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = fileBytes[offset + 1];
    const segmentLength = fileBytes.readUInt16BE(offset + 2);
    const isStartOfFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isStartOfFrame) {
      return {
        height: fileBytes.readUInt16BE(offset + 5),
        width: fileBytes.readUInt16BE(offset + 7),
      };
    }
    offset += 2 + segmentLength;
  }
  throw new Error("No image size found in the JPEG file.");
}
