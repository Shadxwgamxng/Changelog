import { NextResponse, type NextRequest } from "next/server";

/** Öffentliche Seiten; alles andere braucht ein Session-Cookie (echte Prüfung erfolgt serverseitig). */
const PUBLIC = ["/login", "/forgot-password", "/reset-password", "/impressum", "/datenschutz", "/api/health", "/_next", "/logo", "/hero", "/icon", "/favicon"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/" || PUBLIC.some((p) => pathname === p || pathname.startsWith(p + "/") || pathname.startsWith(p + "."))) {
    return NextResponse.next();
  }
  if (!request.cookies.get("svs_session")?.value) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Bitte melde dich an." }, { status: 401 });
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image|.*\\.(?:png|webp|ico|svg|jpg)$).*)"] };
