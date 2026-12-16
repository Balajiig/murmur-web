import { http, HttpResponse } from "msw/http";

import type { Schema } from "@/lib/api/types";
import {
  createToken,
  demoPassword,
  demoUser,
  readToken,
  type MockUser,
} from "@/mocks/token";

function issue(user: MockUser): Schema<"TokenPair"> {
  return {
    access_token: createToken("access", user, 15 * 60),
    refresh_token: createToken("refresh", user, 30 * 24 * 60 * 60),
    token_type: "bearer",
  };
}

const refuse = (status: number, detail: string) =>
  HttpResponse.json({ detail }, { status });

/** These run on the Next.js server, where the auth routes call FastAPI. */
export function createAuthHandlers(base: string) {
  const accounts = new Map([
    [demoUser.email, { user: demoUser, password: demoPassword }],
  ]);

  return [
    http.post(`${base}/auth/login`, async ({ request }) => {
      const body = (await request.json()) as Schema<"LoginRequest">;
      const account = accounts.get(body.email.toLowerCase());
      return account?.password === body.password
        ? HttpResponse.json(issue(account.user))
        : refuse(401, "That email and password do not match.");
    }),
    http.post(`${base}/auth/signup`, async ({ request }) => {
      const body = (await request.json()) as Schema<"SignupRequest">;
      const email = body.email.toLowerCase();
      if (accounts.has(email)) {
        return refuse(409, "An account with this email already exists.");
      }
      const user = { name: body.name, email, workspace: body.workspace_name };
      accounts.set(email, { user, password: body.password });
      return HttpResponse.json(issue(user), { status: 201 });
    }),
    http.post(`${base}/auth/refresh`, async ({ request }) => {
      const body = (await request.json()) as Schema<"RefreshRequest">;
      const user = readToken("refresh", body.refresh_token);
      return user
        ? HttpResponse.json(issue(user))
        : refuse(401, "Your session has ended.");
    }),
    http.post(
      `${base}/auth/logout`,
      () => new HttpResponse(null, { status: 204 }),
    ),
  ];
}
