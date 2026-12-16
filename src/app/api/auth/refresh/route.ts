import { errorResponse, isCrossSite, renewSession } from "@/lib/auth/server";

export function POST(request: Request) {
  return isCrossSite(request)
    ? errorResponse(403, "Request not allowed.")
    : renewSession();
}
