import { readTokens, renewSession, submitToApi } from "@/lib/auth/server";

export async function POST(request: Request) {
  const response = await submitToApi("/auth/verify-email", request);
  // If this browser is logged in, its tokens should carry the change too.
  if (response.ok && (await readTokens()).refreshToken) await renewSession();
  return response;
}
