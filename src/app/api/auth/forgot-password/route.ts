import { submitToApi } from "@/lib/auth/server";

export function POST(request: Request) {
  return submitToApi("/auth/forgot-password", request);
}
