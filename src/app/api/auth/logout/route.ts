import {
  clearTokens,
  errorResponse,
  isCrossSite,
  postToApi,
  readTokens,
} from "@/lib/auth/server";

export async function POST(request: Request) {
  if (isCrossSite(request)) return errorResponse(403, "Request not allowed.");
  const { refreshToken } = await readTokens();
  await clearTokens();
  if (refreshToken) {
    // Logging out here works even if the server cannot be told about it.
    await postToApi("/auth/logout", { refresh_token: refreshToken });
  }
  return new Response(null, { status: 204 });
}
