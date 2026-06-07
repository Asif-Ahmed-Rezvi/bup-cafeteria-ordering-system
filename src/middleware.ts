import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Self-contained session check for the Edge runtime (can't import next/headers
// helpers here). Role-level authorization is enforced by API routes + RoleGuard;
// this only ensures the visitor is authenticated before reaching app pages.

const SESSION_COOKIE = "bup_session";

// Paths that require an authenticated session. Route groups like (customer)
// don't appear in the URL, so we list the concrete customer paths.
const PROTECTED_PREFIXES = [
  "/manager",
  "/kitchen",
  "/admin",
  "/cafeterias",
  "/cart",
  "/checkout",
  "/orders",
  "/notifications",
  "/profile",
];

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}

async function hasValidSession(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    await jwtVerify(token, secret);
    return true;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!isProtected(pathname)) return NextResponse.next();

  if (!(await hasValidSession(req))) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // Skip Next internals, the API, and static assets.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|manifest.json|sw.js|icons|.*\\..*).*)"],
};
