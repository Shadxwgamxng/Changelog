export const MAX_PROOF_BYTES = 50 * 1024 * 1024;

interface Kind {
  ext: string;
  kind: "image" | "video";
  mimes: string[];
  test: (b: Uint8Array) => boolean;
}

const ascii = (b: Uint8Array, from: number, to: number) => String.fromCharCode(...b.slice(from, to));
const KINDS: Kind[] = [
  { ext: "jpg", kind: "image", mimes: ["image/jpeg"], test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: "png", kind: "image", mimes: ["image/png"], test: (b) => b[0] === 0x89 && ascii(b, 1, 4) === "PNG" },
  { ext: "webp", kind: "image", mimes: ["image/webp"], test: (b) => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 12) === "WEBP" },
  { ext: "mp4", kind: "video", mimes: ["video/mp4"], test: (b) => ascii(b, 4, 8) === "ftyp" },
  { ext: "mov", kind: "video", mimes: ["video/quicktime"], test: (b) => ascii(b, 4, 8) === "ftyp" },
  { ext: "webm", kind: "video", mimes: ["video/webm"], test: (b) => b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3 },
];

export type ProofCheck = { ok: true; ext: string; kind: "image" | "video" } | { ok: false; message: string };

/** Prüft Größe, MIME-Typ und die ersten Bytes (Magic Bytes) – der Dateiname zählt nicht. */
export function validateProofFile(file: { name: string; type: string; size: number; head: Uint8Array }): ProofCheck {
  if (file.size === 0) return { ok: false, message: "Die Datei ist leer." };
  if (file.size > MAX_PROOF_BYTES) return { ok: false, message: "Die Datei ist zu groß (maximal 50 MB)." };
  const byMime = KINDS.find((k) => k.mimes.includes(file.type));
  if (!byMime) return { ok: false, message: "Erlaubt sind Fotos (JPG, PNG, WebP) und Videos (MP4, MOV, WebM)." };
  // MP4 und MOV teilen sich die Signatur; MIME-Typ bestimmt die Endung.
  if (!byMime.test(file.head)) return { ok: false, message: "Der Inhalt der Datei passt nicht zum Dateityp." };
  return { ok: true, ext: byMime.ext, kind: byMime.kind };
}

export const PROOF_MIME_BY_EXT: Record<string, string> = Object.fromEntries(KINDS.map((k) => [k.ext, k.mimes[0]!]));
