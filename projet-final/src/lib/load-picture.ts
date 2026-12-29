import type { GrayImage } from "./fingerprint";

const MIN_SIDE = 64;
const MAX_SIDE = 800;

export type Picture = { fileName: string; url: string; image: GrayImage };

export async function loadPicture(file: File): Promise<Picture> {
  const bitmap = await createImageBitmap(file, { colorSpaceConversion: "none" }).catch(() => {
    throw new Error(`${file.name} n'est pas une image lisible.`);
  });
  const { width, height } = bitmap;
  if (Math.min(width, height) < MIN_SIDE || Math.max(width, height) > MAX_SIDE) {
    throw new Error(`${file.name} doit faire entre ${MIN_SIDE} et ${MAX_SIDE} pixels de côté.`);
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "white";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0);
  bitmap.close();

  const pixels = context.getImageData(0, 0, width, height).data;
  const data = Uint8Array.from({ length: width * height }, (_, i) =>
    Math.round(0.299 * pixels[4 * i] + 0.587 * pixels[4 * i + 1] + 0.114 * pixels[4 * i + 2]),
  );
  return { fileName: file.name, url: canvas.toDataURL(), image: { width, height, data } };
}
