import { startSession } from "@/lib/auth/server";

export function POST(request: Request) {
  return startSession("/auth/signup", request);
}
