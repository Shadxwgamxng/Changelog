import { NextResponse, type NextRequest } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { canReviewYouth } from "@/lib/permissions";
import { openProof } from "@/lib/uploads";

export const dynamic = "force-dynamic";

/** Nachweise sind nicht öffentlich: nur der Einreicher, Trainer der Jugend und Admins. Unterstützt Range-Anfragen (Video). */
export async function GET(req: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  const me = await getSessionUser();
  if (!me || !me.approved) return NextResponse.json({ error: "Bitte melde dich an." }, { status: 401 });
  const { name } = await params;
  const sub = await db.submission.findFirst({ where: { fileUrl: `/api/uploads/proofs/${name}` }, include: { challenge: { select: { youth: true } } } });
  if (!sub || (sub.userId !== me.id && !canReviewYouth(me, sub.challenge.youth))) return NextResponse.json({ error: "Nicht gefunden." }, { status: 404 });
  const file = await openProof(name);
  if (!file) return NextResponse.json({ error: "Nicht gefunden." }, { status: 404 });

  const headers: Record<string, string> = { "Content-Type": file.mime, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=3600", "Accept-Ranges": "bytes" };
  const data = await file.read();
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  if (range) {
    const start = range[1] ? Number(range[1]) : Math.max(0, file.size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), file.size - 1) : file.size - 1;
    if (start > end || start >= file.size) return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${file.size}` } });
    return new NextResponse(new Uint8Array(data.subarray(start, end + 1)), { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${file.size}`, "Content-Length": String(end - start + 1) } });
  }
  return new NextResponse(new Uint8Array(data), { headers: { ...headers, "Content-Length": String(file.size) } });
}
