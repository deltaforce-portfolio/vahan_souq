"use client";
/**
 * Shrinks a photo in the browser before upload: longest side at most `maxSide`, re-encoded as JPEG.
 * Phone photos are 3–8 MB; listings only need ~1280 px. Also strips EXIF (including GPS) because the
 * pixels are redrawn onto a canvas, and applies the EXIF rotation first so portrait shots stay upright.
 */
export const ACCEPTED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_PHOTO_BYTES = 15 * 1024 * 1024;

export async function resizePhoto(file: File, maxSide = 1280, quality = 0.78): Promise<string> {
  if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) throw new Error(`${file.name}: use a JPG, PNG or WebP photo`);
  if (file.size > MAX_PHOTO_BYTES) throw new Error(`${file.name}: photos must be under 15 MB`);
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`${file.name}: this photo couldn't be read`);
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser can't process photos");
  ctx.fillStyle = "#fff"; // transparent PNGs would otherwise turn black as JPEG
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", quality);
}
