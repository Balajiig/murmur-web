import { describe, expect, it, vi } from "vitest";

import { demoUser } from "@/mocks/token";

vi.mock("server-only", () => ({}));

const { getPolicyVersion, getPrivacySections } = await import("@/lib/legal");

describe("privacy policy links", () => {
  it("point at each platform's own section", () => {
    expect(getPrivacySections()).toEqual({
      meta: "/privacy#8-meta-instagram-facebook-and-threads",
      youtube: "/privacy#9-google-youtube",
      linkedin: "/privacy#10-linkedin",
      x: "/privacy#11-x-formerly-twitter",
    });
  });

  it("version the policy by its last update", () => {
    expect(getPolicyVersion()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    // Otherwise every demo login asks to accept the policy again.
    expect(demoUser.policy?.version).toBe(getPolicyVersion());
  });
});
