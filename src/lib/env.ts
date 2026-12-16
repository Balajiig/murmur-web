const localApi = "http://localhost:8000/api/v1";

/** FastAPI as the browser reaches it. */
export const publicApiUrl = process.env.NEXT_PUBLIC_API_URL || localApi;

/** True when MSW answers API calls in place of FastAPI. */
export const mockingEnabled =
  process.env.NEXT_PUBLIC_API_MOCKING === "enabled";
