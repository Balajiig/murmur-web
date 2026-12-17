import "server-only";

import { cookies } from "next/headers";

import { REFRESH_COOKIE } from "@/lib/auth/cookies";

/**
 * Whether this browser has a Murmur session, from its cookie alone. Used only to
 * pick where plan buttons go; the public pages never call the API.
 */
export async function hasSession() {
  return (await cookies()).has(REFRESH_COOKIE);
}
