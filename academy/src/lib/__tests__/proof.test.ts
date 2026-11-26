import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateProofFile, MAX_PROOF_BYTES } from "../proof";

const JPEG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1]);
const MP4 = Uint8Array.from([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
const EXE = Uint8Array.from([0x4d, 0x5a, 0x90, 0, 3, 0, 0, 0, 4, 0, 0, 0]);
const f = (over: Partial<{ name: string; type: string; size: number; head: Uint8Array }>) => ({ name: "n.jpg", type: "image/jpeg", size: 1000, head: JPEG, ...over });

describe("validateProofFile", () => {
  it("akzeptiert JPEG mit passendem Header", () => {
    assert.deepEqual(validateProofFile(f({})), { ok: true, ext: "jpg", kind: "image" });
  });
  it("akzeptiert MP4-Video", () => {
    assert.deepEqual(validateProofFile(f({ name: "v.mp4", type: "video/mp4", head: MP4 })), { ok: true, ext: "mp4", kind: "video" });
  });
  it("lehnt .mp4 mit EXE-Header ab", () => {
    const r = validateProofFile(f({ name: "v.mp4", type: "video/mp4", head: EXE }));
    assert.equal(r.ok, false);
  });
  it("lehnt Dateien über dem Limit ab, 50 MB sind erlaubt", () => {
    assert.equal(validateProofFile(f({ size: 51 * 1024 * 1024 })).ok, false);
    assert.equal(validateProofFile(f({ size: MAX_PROOF_BYTES })).ok, true);
  });
  it("lehnt image/gif und leere Dateien ab", () => {
    assert.equal(validateProofFile(f({ type: "image/gif" })).ok, false);
    assert.equal(validateProofFile(f({ size: 0 })).ok, false);
  });
  it("lehnt MIME-Typ ab, der nicht zum Inhalt passt (Video-MIME, JPEG-Inhalt)", () => {
    assert.equal(validateProofFile(f({ type: "video/mp4" })).ok, false);
  });
  it("Fehlermeldung ist verständlich", () => {
    const r = validateProofFile(f({ size: 60 * 1024 * 1024 }));
    assert.ok(!r.ok && r.message.includes("50 MB"));
  });
});
