import type { Schema } from "@/lib/api/types";
import {
  clearTokens,
  errorResponse,
  isCrossSite,
  postToApi,
  readTokens,
  saveTokens,
  tokenResponse,
  unreachable,
} from "@/lib/auth/server";

export async function POST(request: Request) {
  if (isCrossSite(request)) return errorResponse(403, "Request not allowed.");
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
