/** Photos are saved as a square of this many pixels. */
const photoSize = 512;

/** The bucket has the same limit. */
export const maxPhotoBytes = 512 * 1024;

/**
 * Cuts the middle square out of a picture and makes it small. The new file has
 * none of the hidden details of the original, such as where it was taken.
 * Fails when the browser cannot read the picture.
 */
export async function preparePhoto(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file);
  const side = Math.min(picture.width, picture.height);
  const canvas = document.createElement("canvas");
  canvas.width = photoSize;
  canvas.height = photoSize;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot draw pictures");
  // JPEG has no see-through parts. Without this they turn black.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, photoSize, photoSize);
  context.drawImage(
    picture,
    (picture.width - side) / 2,
    (picture.height - side) / 2,
    side,
    side,
    0,
    0,
    photoSize,
    photoSize,
  );
  picture.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No picture"))),
      "image/jpeg",
      0.85,
    ),
  );
}
