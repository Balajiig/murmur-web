import type { Schema } from "@/lib/api/types";

export interface MockUser {
  id: string;
  name: string;
  email: string;
  workspace: string;
  role: Schema<"Role">;
  /** Whether the email address has been confirmed. */
  verified: boolean;
}

export const demoUser: MockUser = {
  id: "member-1",
  name: "Asha Rao",
  email: "demo@murmur.test",
  workspace: "Kite & Co.",
  role: "owner",
  verified: true,
};
/** Same workspace and password. Posts by editors need approval. */
export const demoEditor: MockUser = {
  ...demoUser,
  id: "member-3",
  name: "Leela Nair",
  email: "editor@murmur.test",
  role: "editor",
};
export const demoPassword = "murmur-demo";

interface Payload extends MockUser {
  kind: "access" | "refresh" | "reset" | "verify";
  expires: number;
}

// Readable on purpose: a stand-in for a JWT that only the mocks understand.
export function createToken(
  kind: Payload["kind"],
  user: MockUser,
  seconds: number,
): string {
  const payload: Payload = {
    ...user,
    kind,
    expires: Date.now() + seconds * 1000,
  };
  return `mock.${encodeURIComponent(JSON.stringify(payload))}`;
}

/** The user in the token, or null when it is invalid, expired or the wrong kind. */
export function readToken(
  kind: Payload["kind"],
  token: string | null | undefined,
): MockUser | null {
  if (!token?.startsWith("mock.")) return null;
  try {
    const payload = JSON.parse(decodeURIComponent(token.slice(5))) as Payload;
    if (payload.kind !== kind || payload.expires < Date.now()) return null;
    const { id, name, email, workspace, role, verified } = payload;
    return { id, name, email, workspace, role, verified };
  } catch {
    return null;
  }
}
