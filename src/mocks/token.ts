export interface MockUser {
  name: string;
  email: string;
  workspace: string;
}

export const demoUser: MockUser = {
  name: "Asha Rao",
  email: "demo@murmur.test",
  workspace: "Kite & Co.",
};
export const demoPassword = "murmur-demo";

interface Payload extends MockUser {
  kind: "access" | "refresh";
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
    return {
      name: payload.name,
      email: payload.email,
      workspace: payload.workspace,
    };
  } catch {
    return null;
  }
}
