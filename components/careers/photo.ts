"use client";

// A photo from a new phone is often 4 to 10 MB. Here it is made smaller before it is sent: 2600 px on the long side,
// about 220 dots per inch for a whole A4 page, so small print stays readable. The place where it was taken is gone from the file too.

const LONG_SIDE = 2600;
const LEAVE_UNDER = 1.5 * 1024 * 1024;
const TOO_LARGE_TO_OPEN = 40 * 1024 * 1024;

/** The smaller photo, or the same file when it is small already, is not a photo, or this phone cannot open it. */
export async function smallerPhoto(file: File): Promise<File> {
  if (file.size <= LEAVE_UNDER || file.size > TOO_LARGE_TO_OPEN || !/^image\//.test(file.type)) return file;
  const address = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = address;
    await image.decode();
    const scale = Math.min(1, LONG_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const pen = canvas.getContext('2d');
    if (!pen) return file;
    // A see-through picture would turn black.
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(image, 0, 0, canvas.width, canvas.height);
    const small = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.86));
    return small && small.size < file.size ? new File([small], `${file.name.replace(/\.[^.]*$/, '')}.jpg`, { type: 'image/jpeg' }) : file;
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(address);
  }
}
