import createClient from "openapi-fetch";

import { ApiError, readErrorMessage } from "@/lib/api/errors";
import type { paths } from "@/lib/api/schema";
import {
  clearAccessToken,
  getAccessToken,
  refreshAccessToken,
} from "@/lib/auth/access-token";
import { loginPathFor } from "@/lib/auth/next-path";
import { publicApiUrl } from "@/lib/env";

function goToLogin(): never {
  clearAccessToken();
  const { pathname, search } = window.location;
  window.location.replace(loginPathFor(pathname + search));
  throw new ApiError(401, "Your session has ended. Please log in again.");
}

function withToken(request: Request, token: string): Request {
  request.headers.set("Authorization", `Bearer ${token}`);
  return request;
}

/** Adds the token. On a 401 it refreshes once, then sends the user to log in. */
async function authorizedFetch(request: Request): Promise<Response> {
  // Written out in full so that the bundler can drop the mocks from the server
  // bundle and from builds that do not use them.
  if (
    typeof window !== "undefined" &&
    process.env.NEXT_PUBLIC_API_MOCKING === "enabled"
  ) {
    const { startWorker } = await import("@/mocks/browser");
    await startWorker();
  }
  // Sending a request uses up its body, so keep a copy for the second try.
  const retry = request.clone();
  const token = (await getAccessToken()) ?? goToLogin();
  const response = await fetch(withToken(request, token));
  if (response.status !== 401) return response;

  const fresh = (await refreshAccessToken()) ?? goToLogin();
  const second = await fetch(withToken(retry, fresh));
  return second.status === 401 ? goToLogin() : second;
}

/** Browser only: every call needs the signed-in user's token. */
export const api = createClient<paths>({
  baseUrl: publicApiUrl,
  fetch: authorizedFetch,
});

interface Result<Data> {
  data?: Data;
  error?: unknown;
  response: Response;
}

/** Returns the data, or throws an ApiError for TanStack Query to handle. */
export async function unwrap<Data>(
  pending: Promise<Result<Data>>,
): Promise<Data> {
  const { data, error, response } = await pending;
  if (!response.ok) {
    throw new ApiError(response.status, readErrorMessage(error));
  }
  return data as Data;
}
