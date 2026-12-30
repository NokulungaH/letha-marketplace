import { DomainError } from './errors';

/** Shrinks a chosen photo so it fits in browser storage. A real app would upload it instead. */
export async function photoToDataUrl(file: File, size = 320): Promise<string> {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) throw new DomainError('Choose a JPG, PNG or WebP photo.');
  if (file.size > 10_000_000) throw new DomainError('That photo is larger than 10 MB. Choose a smaller one.');
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new DomainError('That photo couldn’t be opened. Try another one.');
  });
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const side = Math.min(bitmap.width, bitmap.height);
  canvas.getContext('2d')!.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.75);
}
