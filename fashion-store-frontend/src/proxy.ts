import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedPrefixes = ["/account", "/wishlist", "/cart", "/checkout"];
const adminPrefixes = ["/admin"];
const authPages = ["/login", "/register", "/forgot-password"];
const adminRoles = new Set(["superadmin", "staff"]);

const startsWithAny = (pathname: string, prefixes: string[]) =>
  prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

function getRoles(request: NextRequest) {
  const raw = request.cookies.get("userRoles")?.value;
  if (!raw) return [];

  try {
    const decoded = decodeURIComponent(raw);
    const parsed = JSON.parse(decoded);
    return Array.isArray(parsed) ? parsed.map((role) => String(role).toLowerCase()) : [];
  } catch {
    return [];
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("accessToken")?.value;
  const isAuthed = Boolean(accessToken);

  if (startsWithAny(pathname, authPages) && isAuthed) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (startsWithAny(pathname, [...protectedPrefixes, ...adminPrefixes]) && !isAuthed) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (startsWithAny(pathname, adminPrefixes)) {
    const hasAdminRole = getRoles(request).some((role) => adminRoles.has(role));
    if (!hasAdminRole) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/register", "/forgot-password", "/account/:path*", "/wishlist/:path*", "/cart/:path*", "/checkout/:path*", "/admin/:path*"],
};
