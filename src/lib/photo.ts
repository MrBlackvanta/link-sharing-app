export const PHOTO_TYPES = ["image/png", "image/jpeg"];
export const MAX_PHOTO_SIDE = 1024;
const STORED_SIDE = 384;
const STORED_QUALITY = 0.85;

type Size = { width: number; height: number };

export type ReadPhoto =
  | { photo: string; problem?: undefined }
  | { photo?: undefined; problem: string };

export async function readPhoto(file: File): Promise<ReadPhoto> {
  if (!PHOTO_TYPES.includes(file.type)) {
    return {
      problem: "This file isn’t an image we can use. Try a PNG or JPG.",
    };
  }
  const image = await createImageBitmap(file).catch(() => null);
  if (!image) {
    return { problem: "We couldn’t open this image. Try another one." };
  }
  const { width, height } = image;
  if (Math.max(width, height) > MAX_PHOTO_SIDE) {
    return {
      problem: `This image is ${width}x${height}px. It must be below ${MAX_PHOTO_SIDE}x${MAX_PHOTO_SIDE}px.`,
    };
  }
  return { photo: toSquareJpeg(image) };
}

export function centreSquare({ width, height }: Size) {
  const side = Math.min(width, height);
  return { x: (width - side) / 2, y: (height - side) / 2, side };
}

function toSquareJpeg(image: ImageBitmap) {
  const { x, y, side } = centreSquare(image);
  const canvas = document.createElement("canvas");
  const storedSide = Math.min(side, STORED_SIDE);
  canvas.width = storedSide;
  canvas.height = storedSide;

  const context = canvas.getContext("2d")!;
  context.fillStyle = "white";
  context.fillRect(0, 0, storedSide, storedSide);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, x, y, side, side, 0, 0, storedSide, storedSide);
  image.close();
  return canvas.toDataURL("image/jpeg", STORED_QUALITY);
}
