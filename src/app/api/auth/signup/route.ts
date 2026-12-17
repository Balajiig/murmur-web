import { errorResponse, startSession } from "@/lib/auth/server";
import { siteLive } from "@/lib/site";

export function POST(request: Request) {
  if (!siteLive) return errorResponse(403, "Accounts open at launch.");
  return startSession("/auth/signup", request);
}
