import "server-only";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { readErrorMessage } from "@/lib/api/errors";
import type { Schema } from "@/lib/api/types";
import { REFRESH_COOKIE } from "@/lib/auth/cookies";
import { publicApiUrl } from "@/lib/env";

const ACCESS_COOKIE = "murmur_at";
const ACCESS_MAX_AGE = 15 * 60;
const REFRESH_MAX_AGE = 30 * 24 * 60 * 60;

const noStore = { "Cache-Control": "no-store" };

export function errorResponse(status: number, detail: string): NextResponse {
  return NextResponse.json({ detail }, { status, headers: noStore });
}

export function tokenResponse(accessToken: string): NextResponse {
  return NextResponse.json({ access_token: accessToken }, { headers: noStore });
}

/** Browsers label cross-site requests, so another site cannot post here. */
export function isCrossSite(request: Request): boolean {
  return request.headers.get("sec-fetch-site") === "cross-site";
}

export async function readTokens() {
  const store = await cookies();
  return {
    accessToken: store.get(ACCESS_COOKIE)?.value ?? null,
    refreshToken: store.get(REFRESH_COOKIE)?.value ?? null,
  };
}

export async function saveTokens(tokens: Schema<"TokenPair">): Promise<void> {
  const store = await cookies();
  const shared = {
    httpOnly: true,
    // Safari refuses secure cookies on http://localhost.
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  } as const;
  store.set(ACCESS_COOKIE, tokens.access_token, {
    ...shared,
    maxAge: ACCESS_MAX_AGE,
  });
  store.set(REFRESH_COOKIE, tokens.refresh_token, {
    ...shared,
    maxAge: REFRESH_MAX_AGE,
  });
}

export async function clearTokens(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

/** Posts JSON to FastAPI. Returns null when it cannot be reached. */
export async function postToApi(
  path: string,
  body: unknown,
): Promise<Response | null> {
  try {
    return await fetch(`${process.env.API_URL || publicApiUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return null;
  }
}

export const unreachable = () =>
  errorResponse(502, "We could not reach the server. Please try again.");

/** Logs in or signs up with FastAPI and stores the tokens it returns. */
export async function startSession(
  path: "/auth/login" | "/auth/signup",
  request: Request,
): Promise<NextResponse> {
  if (isCrossSite(request)) return errorResponse(403, "Request not allowed.");
  const body: unknown = await request.json().catch(() => null);
  if (!body) return errorResponse(400, "The request was not valid.");

  const response = await postToApi(path, body);
  if (!response) return unreachable();
  const answer: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    return errorResponse(response.status, readErrorMessage(answer));
  }
  const tokens = answer as Schema<"TokenPair">;
  await saveTokens(tokens);
  return tokenResponse(tokens.access_token);
}
