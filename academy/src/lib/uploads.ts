import "server-only";
import { mkdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { env } from "./env";
import { PROOF_MIME_BY_EXT, validateProofFile } from "./proof";
import { ActionError } from "./action";

const NAME_RE = /^[a-f0-9]{32}\.(jpg|png|webp|mp4|mov|webm)$/;
const dir = () => path.join(path.resolve(env.uploadsDir), "proofs");

/** Speichert einen Nachweis nach Prüfung von Typ, Größe und Magic Bytes. Liefert die geschützte URL. */
export async function saveProof(file: File): Promise<{ url: string; type: string }> {
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const check = validateProofFile({ name: file.name, type: file.type, size: file.size, head });
  if (!check.ok) throw new ActionError(check.message, { file: check.message });
  const name = `${randomBytes(16).toString("hex")}.${check.ext}`;
  await mkdir(dir(), { recursive: true });
  await writeFile(path.join(dir(), name), Buffer.from(await file.arrayBuffer()), { mode: 0o640 });
  return { url: `/api/uploads/proofs/${name}`, type: file.type };
}

export function proofNameFromUrl(url: string): string | null {
  const name = url.replace("/api/uploads/proofs/", "");
  return NAME_RE.test(name) ? name : null;
}

export async function deleteProof(url: string | null | undefined) {
  const name = url ? proofNameFromUrl(url) : null;
  if (name) await unlink(path.join(dir(), name)).catch(() => undefined);
}

export async function openProof(name: string) {
  if (!NAME_RE.test(name)) return null;
  const full = path.join(dir(), name);
  try {
    const { size } = await stat(full);
    return { full, size, mime: PROOF_MIME_BY_EXT[name.split(".")[1]!]!, read: () => readFile(full) };
  } catch {
    return null;
  }
}
