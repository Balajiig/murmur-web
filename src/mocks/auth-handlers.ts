import { http, HttpResponse } from "msw/http";

import type { Schema } from "@/lib/api/types";
import {
  createToken,
  demoEditor,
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

const done = () => new HttpResponse(null, { status: 204 });

/** The server has no mailbox, so its emails go to the terminal. */
function sendEmail(to: string, subject: string, path: string) {
  console.info(`\n[mock email] To: ${to}\n  ${subject}: ${path}\n`);
}

/** These run on the Next.js server, where the auth routes call FastAPI. */
export function createAuthHandlers(base: string) {
  const accounts = new Map(
    [demoUser, demoEditor].map((user) => [
      user.email,
      { user, password: demoPassword },
    ]),
  );
  const usedTokens = new Set<string>();

  /** The account an emailed link belongs to. Each link works once. */
  function redeem(kind: "reset" | "verify", token: string) {
    const user = usedTokens.has(token) ? null : readToken(kind, token);
    const account = user && accounts.get(user.email);
    if (!account) return null;
    usedTokens.add(token);
    return account;
  }
  const badLink = () =>
    refuse(400, "This link has expired or has already been used.");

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
      if (!body.accepted_policy_version) {
        return refuse(
          400,
          "Please agree to the Terms of Service and Privacy Policy.",
        );
      }
      const email = body.email.toLowerCase();
      if (accounts.has(email)) {
        return refuse(409, "An account with this email already exists.");
      }
      const user: MockUser = {
        id: "member-1",
        role: "owner",
        name: body.name,
        email,
        workspace: body.workspace_name,
        verified: false,
        policy: {
          version: body.accepted_policy_version,
          at: new Date().toISOString(),
        },
      };
      accounts.set(email, { user, password: body.password });
      const token = createToken("verify", user, 24 * 60 * 60);
      sendEmail(email, "Confirm your email", `/verify-email?token=${token}`);
      return HttpResponse.json(issue(user), { status: 201 });
    }),
    http.post(`${base}/auth/refresh`, async ({ request }) => {
      const body = (await request.json()) as Schema<"RefreshRequest">;
      const user = readToken("refresh", body.refresh_token);
      if (!user) return refuse(401, "Your session has ended.");
      // The account is gone after a server restart. The token still knows it.
      return HttpResponse.json(issue(accounts.get(user.email)?.user ?? user));
    }),
    http.post(`${base}/auth/logout`, done),
    http.post(`${base}/auth/forgot-password`, async ({ request }) => {
      const body = (await request.json()) as Schema<"ForgotPasswordRequest">;
      const account = accounts.get(body.email.toLowerCase());
      if (account) {
        const token = createToken("reset", account.user, 60 * 60);
        sendEmail(
          account.user.email,
          "Reset your password",
          `/reset-password?token=${token}`,
        );
      }
      // The same answer either way, so nobody learns who has an account.
      return done();
    }),
    http.post(`${base}/auth/reset-password`, async ({ request }) => {
      const body = (await request.json()) as Schema<"ResetPasswordRequest">;
      const account = redeem("reset", body.token);
      if (!account) return badLink();
      account.password = body.password;
      return done();
    }),
    http.post(`${base}/auth/verify-email`, async ({ request }) => {
      const body = (await request.json()) as Schema<"VerifyEmailRequest">;
      const account = redeem("verify", body.token);
      if (!account) return badLink();
      account.user = { ...account.user, verified: true };
      return done();
    }),
  ];
}
