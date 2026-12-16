import { NextResponse, type NextRequest } from "next/server";

import { REFRESH_COOKIE } from "@/lib/auth/cookies";
import { loginPathFor } from "@/lib/auth/next-path";

/**
 * Sends signed-out visitors to the login page. This is only a quick check that
 * a session cookie exists; FastAPI decides whether it is valid.
 */
export function proxy(request: NextRequest) {
  if (request.cookies.has(REFRESH_COOKIE)) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  return NextResponse.redirect(
    new URL(loginPathFor(pathname + search), request.url),
  );
}

export const config = { matcher: "/app/:path*" };
