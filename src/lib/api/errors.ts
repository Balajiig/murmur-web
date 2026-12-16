/** An error answer from the API, with a message that can be shown to a user. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const fallback = "Something went wrong. Please try again.";

/**
 * Reads FastAPI's error body. `detail` is a string for raised HTTP errors and
 * a list of `{ msg }` for validation errors.
 */
export function readErrorMessage(body: unknown): string {
  if (typeof body !== "object" || body === null || !("detail" in body)) {
    return fallback;
  }
  const { detail } = body;
  if (typeof detail === "string" && detail) return detail;
  if (Array.isArray(detail)) {
    const first: unknown = detail[0];
    if (
      typeof first === "object" &&
      first !== null &&
      "msg" in first &&
      typeof first.msg === "string"
    ) {
      return first.msg;
    }
  }
  return fallback;
}
