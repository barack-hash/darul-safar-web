// Which kind of file is it really? The name and the kind that a browser reports can both be false, so only the bytes count.
// Used on the phone, to say it at once, and on the server, which decides.

export type FileKind = 'pdf' | 'jpg' | 'png' | 'heic' | 'doc' | 'docx';

export const MIME: Record<FileKind, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  png: 'image/png',
  heic: 'image/heic',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

const starts = (bytes: Uint8Array, sign: number[], at = 0) => sign.every((byte, i) => bytes[at + i] === byte);
const words = (bytes: Uint8Array, from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));

function has(bytes: Uint8Array, find: number[]): boolean {
  for (let at = bytes.indexOf(find[0]); at >= 0; at = bytes.indexOf(find[0], at + 1)) if (starts(bytes, find, at)) return true;
  return false;
}

/** Names inside old Office files are written with two bytes for each letter. */
const wide = (name: string) => [...name].flatMap((letter) => [letter.charCodeAt(0), 0]);

/** The names of the files inside a zip, from the list at its end. null: not a whole zip. */
function namesInZip(bytes: Uint8Array): string[] | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let end = bytes.length - 22;
  const last = Math.max(0, end - 65535);
  while (end >= last && view.getUint32(end, true) !== 0x06054b50) end -= 1;
  if (end < last) return null;
  const count = view.getUint16(end + 10, true);
  let at = view.getUint32(end + 16, true);
  const names: string[] = [];
  for (let i = 0; i < count; i += 1) {
    if (at + 46 > bytes.length || view.getUint32(at, true) !== 0x02014b50) return null;
    const length = view.getUint16(at + 28, true);
    names.push(words(bytes, at + 46, at + 46 + length));
    at += 46 + length + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }
  return names;
}

/** null: not one of the kinds we take. Word files with macros (small programs) are refused too. Needs the whole file. */
export function kindOfFile(bytes: Uint8Array): FileKind | null {
  if (bytes.length < 32) return null;
  // Some programs write a few empty signs before the first word of a PDF.
  if (/^(\u00ef\u00bb\u00bf)?\s{0,8}%PDF-\d/.test(words(bytes, 0, 24))) return 'pdf';
  if (starts(bytes, [0xff, 0xd8, 0xff])) return 'jpg';
  if (starts(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  if (words(bytes, 4, 8) === 'ftyp') {
    const size = Math.min(new DataView(bytes.buffer, bytes.byteOffset, 4).getUint32(0), 256, bytes.length);
    const brands = words(bytes, 8, size).match(/[^]{4}/g) ?? [];
    return brands.some((brand) => ['heic', 'heix', 'heim', 'heis'].includes(brand)) ? 'heic' : null;
  }
  // The old Office box also holds Excel files and installers: only with a Word text inside it is a Word file.
  if (starts(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) return has(bytes, wide('WordDocument')) && !has(bytes, wide('_VBA_PROJECT')) ? 'doc' : null;
  if (starts(bytes, [0x50, 0x4b, 0x03, 0x04])) {
    const names = namesInZip(bytes);
    return names?.includes('[Content_Types].xml') && names.some((name) => /^word\/document\d*\.xml$/.test(name)) && !names.some((name) => /vbaProject|\.(exe|dll|js|vbs|apk|dex)$/i.test(name)) ? 'docx' : null;
  }
  return null;
}
