import { http, HttpResponse } from "msw/http";
import { delay } from "msw/utils/delay";

import type { Schema } from "@/lib/api/types";
import { publicApiUrl } from "@/lib/env";
import { defaultLimits, platforms, type Platform } from "@/lib/platforms";
import { db, save } from "@/mocks/database";
import { endpoint, find, newId, Refusal } from "@/mocks/endpoint";

type Variant = Schema<"PostVariant">;

const PUBLISH_MS = 4000;

export const allVariants = () => db().posts.flatMap((post) => post.variants);

/**
 * Does the publishing worker's job whenever the data is read: posts that are
 * due start publishing, and end a few seconds later as published or failed.
 */
export function publishDue(): void {
  const data = db();
  const now = Date.now();
  let changed = false;
  for (const variant of allVariants()) {
    if (
      variant.status === "scheduled" &&
      new Date(variant.scheduled_at).getTime() <= now
    ) {
      variant.status = "publishing";
      data.publishing[variant.id] = now;
      changed = true;
    } else if (
      variant.status === "publishing" &&
      now - (data.publishing[variant.id] ?? 0) > PUBLISH_MS
    ) {
      const account = data.connections.find((c) => c.id === variant.account_id);
      if (account?.status === "connected") {
        variant.status = "published";
        variant.platform_post_id = newId(variant.platform);
        variant.permalink = `https://example.com/${variant.platform}/${variant.id}`;
      } else {
        variant.status = "failed";
        variant.error =
          "Murmur has lost access to this account. Reconnect it, then retry.";
      }
      delete data.publishing[variant.id];
      changed = true;
    }
  }
  if (changed) save();
}

const isLocked = ({ status }: Variant) =>
  status === "published" || status === "publishing";

function findEditable(id: string): Variant {
  const variant = find(allVariants(), id);
  if (isLocked(variant)) {
    throw new Refusal(409, "A published post cannot be changed.");
  }
  return variant;
}

/** Editors cannot schedule on their own when the workspace asks for approval. */
function checkApproval(
  role: Schema<"Role">,
  variants: { status?: Variant["status"] }[],
): void {
  if (role === "viewer") throw new Refusal(403, "Viewers cannot change posts.");
  if (
    role === "editor" &&
    db().workspace?.approval_required &&
    variants.some((variant) => variant.status === "scheduled")
  ) {
    throw new Refusal(403, "A reviewer has to approve this post first.");
  }
}

const toVariant = (input: Schema<"VariantInput">): Variant => ({
  ...input,
  id: newId("variant"),
});

const hashtags = "#contentmarketing #smallbusiness #marketingtips";

function adapt(
  platform: Platform,
  caption: string,
): Schema<"Adaptation"> {
  const text = caption.trim();
  const [first, ...rest] = text.split(/(?<=[.!?])\s+/);
  switch (platform) {
    case "linkedin":
      return {
        caption: [first, rest.join(" "), "What would you add?"]
          .filter(Boolean)
          .join("\n\n"),
      };
    case "instagram":
      return { caption: `${text}\n\n${hashtags}` };
    case "youtube":
      return {
        title: first.replace(/[.]$/, "").slice(0, 100),
        caption: `${text}\n\nSubscribe for a new video every week.`,
      };
  }
}

const mediaCache = () => caches.open("murmur-mock-media");

export const postHandlers = [
  endpoint("get", "/posts", ({ url }) => {
    publishDue();
    const query = url.searchParams;
    const from = new Date(query.get("from") ?? 0);
    const to = new Date(query.get("to") ?? 8.64e15);
    const wanted = query.getAll("platform[]") as Platform[];
    const campaign = query.get("campaign");
    const status = query.get("status");
    return db()
      .posts.filter((post) => !campaign || post.campaign_id === campaign)
      .map((post) => ({
        ...post,
        variants: post.variants.filter((variant) => {
          const at = new Date(variant.scheduled_at);
          return (
            at >= from &&
            at < to &&
            (wanted.length === 0 || wanted.includes(variant.platform)) &&
            (!status || variant.status === status)
          );
        }),
      }))
      .filter((post) => post.variants.length > 0);
  }),
  endpoint(
    "post",
    "/posts",
    async ({ body, user }) => {
      const input = await body<Schema<"PostCreate">>();
      checkApproval(user.role, input.variants);
      const post: Schema<"Post"> = {
        ...input,
        id: newId("post"),
        workspace_id: "ws-1",
        created_by: user.id,
        variants: input.variants.map(toVariant),
      };
      db().posts.push(post);
      publishDue();
      return post;
    },
    201,
  ),
  endpoint("get", "/posts/:id", ({ params }) => {
    publishDue();
    return find(db().posts, params.id);
  }),
  endpoint("patch", "/posts/:id", async ({ params, body, user }) => {
    const post = find(db().posts, params.id);
    const { variants, campaign_id, ...fields } =
      await body<Schema<"PostUpdate">>();
    checkApproval(user.role, variants ?? []);
    Object.assign(post, fields);
    if (campaign_id) post.campaign_id = campaign_id;
    else if (campaign_id === null) delete post.campaign_id;
    if (variants) {
      const changed = variants.map((input) => {
        const current = post.variants.find(({ id }) => id === input.id);
        if (!current) return toVariant(input);
        if (isLocked(current)) return current;
        const next: Variant = { ...current, ...input, id: current.id };
        delete next.error;
        return next;
      });
      const dropped = post.variants.filter(
        (variant) => isLocked(variant) && !changed.includes(variant),
      );
      post.variants = [...dropped, ...changed];
    }
    publishDue();
    return post;
  }),
  endpoint("delete", "/posts/:id", ({ params, user }) => {
    checkApproval(user.role, []);
    const data = db();
    const post = find(data.posts, params.id);
    if (post.variants.some(isLocked)) {
      throw new Refusal(409, "A published post cannot be deleted here.");
    }
    data.posts = data.posts.filter(({ id }) => id !== post.id);
    return null;
  }),
  endpoint("patch", "/variants/:id", async ({ params, body, user }) => {
    const variant = findEditable(params.id);
    const input = await body<Schema<"VariantUpdate">>();
    checkApproval(user.role, [input]);
    Object.assign(variant, input);
    return variant;
  }),
  endpoint("post", "/variants/:id/retry", ({ params }) => {
    const variant = find(allVariants(), params.id);
    if (variant.status !== "failed") {
      throw new Refusal(409, "Only a failed post can be retried.");
    }
    variant.status = "publishing";
    delete variant.error;
    db().publishing[variant.id] = Date.now();
    return variant;
  }),
  endpoint("post", "/variants/:id/ai-adapt", async ({ params, body }) => {
    const variant = findEditable(params.id);
    const { caption } = await body<Schema<"AdaptRequest">>();
    await delay(700);
    return adapt(variant.platform, caption);
  }),
  endpoint("get", "/platforms/limits", () =>
    platforms.map((platform) => defaultLimits[platform]),
  ),
  endpoint("post", "/media/upload-url", async ({ body }) => {
    const { filename } = await body<Schema<"UploadUrlRequest">>();
    const url = `${publicApiUrl}/mock-upload/${newId("file")}/${encodeURIComponent(filename)}`;
    return { upload_url: url, file_url: url };
  }),
  // These two stand in for the storage service, which takes no token.
  http.put(`${publicApiUrl}/mock-upload/:file/:name`, async ({ request }) => {
    const file = await request.blob();
    const type = request.headers.get("Content-Type") ?? file.type;
    await (
      await mediaCache()
    ).put(
      request.url,
      new Response(file, { headers: { "Content-Type": type } }),
    );
    return new HttpResponse(null, { status: 200 });
  }),
  http.get(
    `${publicApiUrl}/mock-upload/:file/:name`,
    async ({ request }) =>
      (await (await mediaCache()).match(request.url)) ??
      new HttpResponse(null, { status: 404 }),
  ),
  endpoint("get", "/campaigns", () => db().campaigns),
  endpoint(
    "post",
    "/campaigns",
    async ({ body }) => {
      const campaign: Schema<"Campaign"> = {
        ...(await body<Schema<"CampaignInput">>()),
        id: newId("campaign"),
      };
      db().campaigns.push(campaign);
      return campaign;
    },
    201,
  ),
  endpoint("patch", "/campaigns/:id", async ({ params, body }) =>
    Object.assign(
      find(db().campaigns, params.id),
      await body<Schema<"CampaignUpdate">>(),
    ),
  ),
];
