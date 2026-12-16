import { http, HttpResponse } from "msw/http";
import { delay } from "msw/utils/delay";

import { publicApiUrl } from "@/lib/env";
import { save } from "@/mocks/database";
import { readToken, type MockUser } from "@/mocks/token";

export interface Context {
  params: Record<string, string>;
  url: URL;
  user: MockUser;
  /** The JSON body, typed as the caller expects it. */
  body: <T>() => Promise<T>;
}

type Answer = object | null;

export class Refusal extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Wraps a mock endpoint with what every real one has: a short wait, a token
 * check and FastAPI's error shape. A null answer becomes 204 No Content.
 */
export function endpoint(
  method: "get" | "post" | "put" | "patch" | "delete",
  path: string,
  answer: (context: Context) => Answer | Promise<Answer>,
  status = 200,
) {
  return http[method](`${publicApiUrl}${path}`, async ({ request, params }) => {
    await delay(250);
    const token = request.headers.get("Authorization")?.replace("Bearer ", "");
    const user = readToken("access", token);
    if (!user) {
      return HttpResponse.json({ detail: "Token expired" }, { status: 401 });
    }
    try {
      const result = await answer({
        params: params as Record<string, string>,
        url: new URL(request.url),
        user,
        body: async <T>() => (await request.json()) as T,
      });
      if (method !== "get") save();
      return result === null
        ? new HttpResponse(null, { status: 204 })
        : HttpResponse.json(result, { status });
    } catch (error) {
      if (!(error instanceof Refusal)) throw error;
      return HttpResponse.json(
        { detail: error.message },
        { status: error.status },
      );
    }
  });
}

export const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

export function find<T extends { id: string }>(items: T[], id: string): T {
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new Refusal(404, "We could not find that item.");
  return item;
}
