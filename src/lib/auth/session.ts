import { ApiError, readErrorMessage } from "@/lib/api/errors";
import type { Schema } from "@/lib/api/types";
import { clearAccessToken } from "@/lib/auth/access-token";

async function post(path: string, body?: unknown): Promise<void> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError(0, "We could not reach the server. Please try again.");
  });
  if (!response.ok) {
    const answer: unknown = await response.json().catch(() => null);
    throw new ApiError(response.status, readErrorMessage(answer));
  }
  clearAccessToken();
}

export const logIn = (body: Schema<"LoginRequest">) =>
  post("/api/auth/login", body);

export const signUp = (body: Schema<"SignupRequest">) =>
  post("/api/auth/signup", body);

export const requestPasswordReset = (body: Schema<"ForgotPasswordRequest">) =>
  post("/api/auth/forgot-password", body);

export const resetPassword = (body: Schema<"ResetPasswordRequest">) =>
  post("/api/auth/reset-password", body);

export const verifyEmail = (body: Schema<"VerifyEmailRequest">) =>
  post("/api/auth/verify-email", body);

/** Leaves with a full page load, which drops all data held in memory. */
export async function logOut(): Promise<void> {
  await post("/api/auth/logout");
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load is the point
  window.location.assign("/login");
}
