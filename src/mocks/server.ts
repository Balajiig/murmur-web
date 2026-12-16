import { setupServer } from "msw/node";

import { publicApiUrl } from "@/lib/env";
import { createAuthHandlers } from "@/mocks/auth-handlers";

export const mockServer = setupServer(
  ...createAuthHandlers(process.env.API_URL || publicApiUrl),
);
