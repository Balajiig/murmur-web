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

async function saveTokens(tokens: Schema<"TokenPair">): Promise<void> {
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

const unreachable = () =>
  errorResponse(502, "We could not reach the server. Please try again.");

/** Passes a form on to FastAPI. Gives back its answer, or the error to show. */
async function forward(
  path: string,
  request: Request,
): Promise<{ answer: unknown } | { failure: NextResponse }> {
  if (isCrossSite(request)) {
    return { failure: errorResponse(403, "Request not allowed.") };
  }
  const body: unknown = await request.json().catch(() => null);
  if (!body) return { failure: errorResponse(400, "The request was not valid.") };

  const response = await postToApi(path, body);
  if (!response) return { failure: unreachable() };
  const answer: unknown = await response.json().catch(() => null);
  return response.ok
    ? { answer }
    : { failure: errorResponse(response.status, readErrorMessage(answer)) };
}

/** Logs in or signs up with FastAPI and stores the tokens it returns. */
export async function startSession(
  path: "/auth/login" | "/auth/signup",
  request: Request,
): Promise<NextResponse> {
  const result = await forward(path, request);
  if ("failure" in result) return result.failure;
  const tokens = result.answer as Schema<"TokenPair">;
  await saveTokens(tokens);
  return tokenResponse(tokens.access_token);
}

/** For the forms that only succeed or fail: password reset and email checks. */
export async function submitToApi(
  path: "/auth/forgot-password" | "/auth/reset-password" | "/auth/verify-email",
  request: Request,
): Promise<NextResponse> {
  const result = await forward(path, request);
  return "failure" in result
    ? result.failure
    : new NextResponse(null, { status: 204, headers: noStore });
}

/** Swaps the refresh token for a new pair. */
export async function renewSession(): Promise<NextResponse> {
  const { refreshToken } = await readTokens();
  if (!refreshToken) return errorResponse(401, "Not logged in.");

  const response = await postToApi("/auth/refresh", {
    refresh_token: refreshToken,
  });
  // Only a clear refusal ends the session. An outage must not log people out.
  if (response && response.status >= 400 && response.status < 500) {
    if (response.status === 429) return unreachable();
    await clearTokens();
    return errorResponse(401, "Your session has ended.");
  }
  if (!response?.ok) return unreachable();

  const tokens = (await response.json()) as Schema<"TokenPair">;
  await saveTokens(tokens);
  return tokenResponse(tokens.access_token);
}
