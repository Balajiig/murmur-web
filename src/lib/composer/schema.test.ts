import { describe, expect, it } from "vitest";

import type { Schema } from "@/lib/api/types";
import { checkMedia, composerSchema } from "@/lib/composer/schema";
import {
  newValues,
  toRequest,
  valuesFromPost,
  type ComposerMedia,
  type ComposerValues,
} from "@/lib/composer/values";
import { defaultLimits } from "@/lib/platforms";

const timeZone = "Asia/Kolkata";
const account = (
  platform: "instagram" | "linkedin" | "youtube",
  status: "connected" | "expired" = "connected",
): Schema<"Connection"> => ({
  id: `acc-${platform}`,
  platform,
  status,
  account_name: platform,
  avatar_url: null,
  connected_at: "2026-01-01T00:00:00Z",
});
const accounts = [
  account("instagram"),
  account("linkedin"),
  account("youtube", "expired"),
];
const photo: ComposerMedia = {
  url: "https://example.com/a.jpg",
  type: "image",
  mime: "image/jpeg",
  width: 1080,
  height: 1080,
  size_mb: 2,
};
const video: ComposerMedia = {
  url: "https://example.com/a.mp4",
  type: "video",
  mime: "video/mp4",
  duration_s: 60,
  size_mb: 40,
};

const schema = composerSchema({
  limits: defaultLimits,
  accounts,
  timeZone,
  // 10:00 in Kolkata.
  now: () => Date.parse("2026-12-16T04:30:00Z"),
});

function values(change: (draft: ComposerValues) => void = () => {}) {
  const result = newValues({ date: "2026-12-20", time: "10:00" }, accounts);
  Object.assign(result, {
    intent: "schedule",
    title: "Launch",
    caption: "Hello",
    media: [photo],
  });
  change(result);
  return result;
}

function problems(input: ComposerValues): Record<string, string> {
  const result = schema.safeParse(input);
  if (result.success) return {};
  return Object.fromEntries(
    result.error.issues.map((issue) => [issue.path.join("."), issue.message]),
  );
}

describe("composerSchema", () => {
  it("accepts a post that fits its platforms", () => {
    expect(problems(values())).toEqual({});
  });

  it("starts with the connected platforms only", () => {
    const { variants } = values();
    expect(variants.instagram.enabled).toBe(true);
    expect(variants.youtube.enabled).toBe(false);
  });

  it("asks only for a title when saving a draft", () => {
    const draft = values((v) => {
      v.intent = "draft";
      v.title = " ";
      v.caption = "x".repeat(9000);
      v.media = [];
    });
    expect(problems(draft)).toEqual({ title: "Give the post a title" });
  });

  it("needs a platform", () => {
    const none = values((v) => {
      v.variants.instagram.enabled = false;
      v.variants.linkedin.enabled = false;
    });
    expect(problems(none)).toEqual({
      variants: "Choose at least one platform",
    });
  });

  it("checks the caption against each platform's own limit", () => {
    const long = values((v) => {
      v.caption = "x".repeat(2201);
    });
    expect(problems(long)).toEqual({
      "variants.instagram.caption": "Too long for Instagram by 1 character",
    });
    long.variants.instagram.caption = "Short";
    expect(problems(long)).toEqual({});
  });

  it("checks YouTube's title and video", () => {
    const youtube = values((v) => {
      v.variants.youtube.enabled = true;
    });
    expect(problems(youtube)).toEqual({
      "variants.youtube.title": "YouTube needs a title",
      "variants.youtube.media": "YouTube only takes MP4 or MOV files",
    });
    youtube.variants.youtube.media = [video];
    youtube.variants.youtube.title = "x".repeat(101);
    expect(problems(youtube)).toEqual({
      "variants.youtube.title": "Keep the title to 100 characters",
    });
    youtube.variants.youtube.title = "x".repeat(100);
    expect(problems(youtube)).toEqual({});
  });

  it("refuses to publish now through an expired account", () => {
    const now = values((v) => {
      v.intent = "publish";
      v.variants.youtube = {
        ...v.variants.youtube,
        enabled: true,
        title: "A title",
        media: [video],
      };
    });
    expect(problems(now)).toEqual({
      "variants.youtube.account_id": "Reconnect youtube first",
    });
  });

  it("reads times in the workspace's time zone", () => {
    const at = (time: string) =>
      problems(values((v) => void (v.slot = { date: "2026-12-16", time })));
    expect(at("10:01")).toEqual({});
    expect(at("10:00")).toEqual({
      "variants.instagram.slot": "Choose a time in the future",
      "variants.linkedin.slot": "Choose a time in the future",
    });
    expect(Object.values(at(""))).toContain("Choose a date and time");
  });

  it("leaves published versions alone", () => {
    const published = values((v) => {
      v.variants.instagram.status = "published";
      v.variants.instagram.caption = "x".repeat(9000);
    });
    expect(problems(published)).toEqual({});
    const request = toRequest(published, timeZone, () => "scheduled");
    expect(request.variants.map(({ platform }) => platform)).toEqual([
      "linkedin",
    ]);
  });
});

describe("checkMedia", () => {
  const check = (file: Partial<ComposerMedia>, base = photo) =>
    checkMedia(
      [{ ...base, ...file }],
      "instagram",
      defaultLimits.instagram.media,
    );

  it("checks type, size, shape and length", () => {
    expect(check({ mime: "image/png" })).toMatch(/JPEG, MP4, or MOV/);
    expect(check({ size_mb: 9 })).toMatch(/up to 8 MB/);
    expect(check({ width: 1080, height: 1920 })).toMatch(/too tall/);
    expect(check({ width: 2000, height: 1000 })).toMatch(/too wide/);
    expect(check({ width: 1080, height: 1350 })).toBeNull();
    expect(check({ duration_s: 2 }, video)).toMatch(/at least 3 seconds/);
    expect(check({ duration_s: 901 }, video)).toMatch(/up to 15 minutes/);
    expect(check({ width: 1080, height: 1920 }, video)).toBeNull();
  });

  it("counts files", () => {
    const many = Array.from({ length: 11 }, () => photo);
    expect(
      checkMedia(many, "instagram", defaultLimits.instagram.media),
    ).toMatch(/up to 10/);
    expect(
      checkMedia([video, video], "youtube", defaultLimits.youtube.media),
    ).toMatch(/one video/);
  });
});

describe("values", () => {
  it("survives saving and reopening", () => {
    const original = values((v) => {
      v.variants.linkedin.caption = "Hello, LinkedIn";
      v.variants.linkedin.slot = { date: "2026-12-21", time: "09:30" };
    });
    const request = toRequest(original, timeZone, () => "draft");
    expect(request.variants.map((v) => v.scheduled_at)).toEqual([
      "2026-12-20T04:30:00.000Z",
      "2026-12-21T04:00:00.000Z",
    ]);
    const reopened = valuesFromPost(
      {
        ...request,
        id: "p",
        workspace_id: "w",
        created_by: "m",
        variants: request.variants.map((v) => ({ ...v, id: v.platform })),
      },
      timeZone,
      accounts,
    );
    expect(reopened.caption).toBe("Hello");
    expect(reopened.slot).toEqual(original.slot);
    expect(reopened.variants.instagram.caption).toBeNull();
    expect(reopened.variants.linkedin.caption).toBe("Hello, LinkedIn");
    expect(reopened.variants.linkedin.slot).toEqual({
      date: "2026-12-21",
      time: "09:30",
    });
  });
});
