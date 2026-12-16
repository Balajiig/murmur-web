export const defaultAppPath = "/app";

/** Accepts only paths inside the app, so a link cannot redirect elsewhere. */
export function safeNextPath(value: string | null | undefined): string {
  if (!value || !/^\/app(?:[/?#]|$)/.test(value) || value.includes("\\")) {
    return defaultAppPath;
  }
  return value;
}

export function loginPathFor(current: string): string {
  return `/login?next=${encodeURIComponent(safeNextPath(current))}`;
}
