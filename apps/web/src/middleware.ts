import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ["/login", "/signup"];
  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));

  // Since we're using localStorage for auth (client-side only),
  // we can't check authentication in middleware.
  // The client-side layout will handle protected route redirects.
  // This middleware is kept for potential future cookie-based auth.

  // For now, just allow all requests through
  // Client-side components will handle authentication checks
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};

