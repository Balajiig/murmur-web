import { ApiError, readErrorMessage } from "@/lib/api/errors";

// The access token lives only in this tab's memory. The httpOnly cookies that
// back it are out of reach of scripts.
let cached: string | null = null;
let pendingRead: Promise<string | null> | null = null;
let pendingRefresh: Promise<string | null> | null = null;

async function requestToken(
  path: string,
  init?: RequestInit,
): Promise<string | null> {
  const response = await fetch(path, { ...init, cache: "no-store" });
  if (response.status === 401) return null;
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    // The session may still be good, so this must not look like a logout.
    throw new ApiError(response.status, readErrorMessage(body));
  }
  const { access_token } = body as { access_token: string };
  return access_token;
}

/** One refresh at a time in this tab, and across tabs where locks exist. */
export function refreshAccessToken(): Promise<string | null> {
  pendingRefresh ??= (async () => {
    const run = () => requestToken("/api/auth/refresh", { method: "POST" });
    try {
      cached =
        "locks" in navigator
          ? await navigator.locks.request("murmur-refresh", run)
          : await run();
      return cached;
    } finally {
      pendingRefresh = null;
    }
  })();
  return pendingRefresh;
}

/** The current token, or null when the user has to log in again. */
export async function getAccessToken(): Promise<string | null> {
  if (cached) return cached;
  pendingRead ??= (async () => {
    try {
      cached = await requestToken("/api/auth/token");
      return cached ?? (await refreshAccessToken());
    } finally {
      pendingRead = null;
    }
  })();
  return pendingRead;
}

export function clearAccessToken(): void {
  cached = null;
}
