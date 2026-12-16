import { clearTokens, submitToApi } from "@/lib/auth/server";

export async function POST(request: Request) {
  const response = await submitToApi("/auth/reset-password", request);
  // A new password ends every session, this browser's included.
  if (response.ok) await clearTokens();
  return response;
}
