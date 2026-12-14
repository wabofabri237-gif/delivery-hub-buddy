export const PRODUCT_PHOTO_MAX_BYTES = 10 * 1024 * 1024;
export const PRODUCT_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateProductPhoto(file: { size: number; type: string }) {
  if (!PRODUCT_PHOTO_TYPES.includes(file.type))
    throw new Error("Choisissez une photo JPG, PNG ou WebP.");
  if (file.size <= 0 || file.size > PRODUCT_PHOTO_MAX_BYTES)
    throw new Error("La photo doit faire moins de 10 Mo.");
}

export function photoMatchesType(bytes: Uint8Array, type: string) {
  if (type === "image/jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (type === "image/png")
    return [137, 80, 78, 71, 13, 10, 26, 10].every((value, i) => bytes[i] === value);
  if (type === "image/webp")
    return (
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  return false;
}
