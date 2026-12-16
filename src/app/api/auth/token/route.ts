import { errorResponse, readTokens, tokenResponse } from "@/lib/auth/server";

/** Hands the access token to this site's scripts, which keep it in memory. */
export async function GET() {
  const { accessToken } = await readTokens();
  return accessToken
    ? tokenResponse(accessToken)
    : errorResponse(401, "Not logged in.");
}
