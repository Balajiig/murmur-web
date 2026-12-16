import { endOfWeek, isWithinInterval, startOfWeek } from "date-fns";
import { http, HttpResponse } from "msw/http";
import { delay } from "msw/utils/delay";

import type { Schema } from "@/lib/api/types";
import { publicApiUrl } from "@/lib/env";
import type { Platform } from "@/lib/platforms";
import { db, resetDatabase, save } from "@/mocks/database";
import { readToken, type MockUser } from "@/mocks/token";

interface Context {
  params: Record<string, string>;
  url: URL;
  user: MockUser;
  /** The JSON body, typed as the caller expects it. */
  body: <T>() => Promise<T>;
}

type Answer = object | null;

class Refusal extends Error {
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
function endpoint(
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

const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

function find<T extends { id: string }>(items: T[], id: string): T {
  const item = items.find((entry) => entry.id === id);
  if (!item) throw new Refusal(404, "We could not find that item.");
  return item;
}

const allVariants = () => db().posts.flatMap((post) => post.variants);

function workspaceFor(user: MockUser): Schema<"Workspace"> {
  const data = db();
  data.workspace ??= {
    id: "ws-1",
    name: user.workspace,
    timezone: "Asia/Kolkata",
  };
  return data.workspace;
}

const account = [
  endpoint(
    "get",
    "/me",
    ({ user }): Schema<"Me"> => ({
      id: "member-1",
      name: user.name,
      email: user.email,
      role: "owner",
      workspace: workspaceFor(user),
    }),
  ),
  endpoint("get", "/notifications", () => db().notifications),
  endpoint("get", "/dashboard/summary", (): Schema<"DashboardSummary"> => {
    const now = new Date();
    const week = {
      start: startOfWeek(now, { weekStartsOn: 1 }),
      end: endOfWeek(now, { weekStartsOn: 1 }),
    };
    const thisWeek = (date: string) => isWithinInterval(new Date(date), week);
    const variants = allVariants().filter((v) => thisWeek(v.scheduled_at));
    return {
      scheduled_this_week: variants.filter((v) => v.status === "scheduled")
        .length,
      published_this_week: variants.filter((v) => v.status === "published")
        .length,
      replies_sent_this_week: db().comments.filter(
        (c) => c.status === "sent" && thisWeek(c.created_at),
      ).length,
      active_flows: db().flows.filter((f) => f.status === "active").length,
    };
  }),
];

const posts = [
  endpoint("get", "/posts", ({ url }) => {
    const from = new Date(url.searchParams.get("from") ?? 0);
    const to = new Date(url.searchParams.get("to") ?? 8.64e15);
    const wanted = url.searchParams.getAll("platform[]") as Platform[];
    return db()
      .posts.map((post) => ({
        ...post,
        variants: post.variants.filter((variant) => {
          const at = new Date(variant.scheduled_at);
          return (
            at >= from &&
            at < to &&
            (wanted.length === 0 || wanted.includes(variant.platform))
          );
        }),
      }))
      .filter((post) => post.variants.length > 0);
  }),
  endpoint(
    "post",
    "/posts",
    async ({ body }) => {
      const input = await body<Schema<"PostCreate">>();
      const post: Schema<"Post"> = {
        ...input,
        id: newId("post"),
        variants: input.variants.map((variant) => ({
          ...variant,
          id: newId("variant"),
        })),
      };
      db().posts.push(post);
      return post;
    },
    201,
  ),
  endpoint("get", "/posts/:id", ({ params }) => find(db().posts, params.id)),
  endpoint("patch", "/variants/:id", async ({ params, body }) => {
    const variant = find(allVariants(), params.id);
    if (variant.status === "published" || variant.status === "publishing") {
      throw new Refusal(409, "A published post cannot be changed.");
    }
    return Object.assign(variant, await body<Schema<"VariantUpdate">>());
  }),
  endpoint("post", "/variants/:id/retry", ({ params }) => {
    const variant = find(allVariants(), params.id);
    if (variant.status !== "failed") {
      throw new Refusal(409, "Only a failed post can be retried.");
    }
    variant.status = "published";
    variant.permalink = `https://example.com/${variant.platform}/${variant.id}`;
    delete variant.error;
    return variant;
  }),
  endpoint("post", "/ai/variations", async ({ body }) => {
    const { platform, caption } = await body<Schema<"VariationRequest">>();
    await delay(700);
    const openings: Record<Platform, string> = {
      instagram: "Save this one for later.",
      linkedin: "A short lesson from this week:",
      youtube: "In this video:",
    };
    return { caption: `${openings[platform]}\n\n${caption}` };
  }),
  endpoint("post", "/media/upload-url", async ({ body }) => {
    const { filename } = await body<Schema<"UploadUrlRequest">>();
    const url = `${publicApiUrl}/mock-upload/${newId("file")}/${encodeURIComponent(filename)}`;
    return { upload_url: url, file_url: url };
  }),
  // Stands in for the storage service, which takes no token.
  http.put(
    `${publicApiUrl}/mock-upload/:file/:name`,
    () => new HttpResponse(null, { status: 200 }),
  ),
  endpoint("get", "/campaigns", () => db().campaigns),
];

const setFlowStatus =
  (status: Schema<"FlowStatus">) =>
  ({ params }: Context) =>
    Object.assign(find(db().flows, params.id), {
      status,
      updated_at: new Date().toISOString(),
    });

const flows = [
  endpoint("get", "/flows", () => db().flows),
  endpoint(
    "post",
    "/flows",
    async ({ body }) => {
      const flow: Schema<"Flow"> = {
        ...(await body<Schema<"FlowInput">>()),
        id: newId("flow"),
        status: "draft",
        last_run_at: null,
        updated_at: new Date().toISOString(),
      };
      db().flows.push(flow);
      return flow;
    },
    201,
  ),
  endpoint("get", "/flows/:id", ({ params }) => find(db().flows, params.id)),
  endpoint("put", "/flows/:id", async ({ params, body }) =>
    Object.assign(
      find(db().flows, params.id),
      await body<Schema<"FlowInput">>(),
      { updated_at: new Date().toISOString() },
    ),
  ),
  endpoint("post", "/flows/:id/activate", setFlowStatus("active")),
  endpoint("post", "/flows/:id/deactivate", setFlowStatus("paused")),
  endpoint("get", "/flows/:id/runs", ({ params }) => {
    find(db().flows, params.id);
    return db().runs[params.id] ?? [];
  }),
];

const setCommentStatus =
  (status: Schema<"CommentStatus">) =>
  ({ params }: Context) => {
    const comment = find(db().comments, params.id);
    if (comment.status === "sent" || comment.status === "skipped") {
      throw new Refusal(409, "This comment has already been handled.");
    }
    comment.status = status;
    return comment;
  };

const comments = [
  endpoint("get", "/comment-rules", () => db().rules),
  endpoint(
    "post",
    "/comment-rules",
    async ({ body }) => {
      const rule: Schema<"CommentRule"> = {
        ...(await body<Schema<"CommentRuleInput">>()),
        id: newId("rule"),
        created_at: new Date().toISOString(),
      };
      db().rules.push(rule);
      return rule;
    },
    201,
  ),
  endpoint("patch", "/comment-rules/:id", async ({ params, body }) =>
    Object.assign(
      find(db().rules, params.id),
      await body<Schema<"CommentRuleUpdate">>(),
    ),
  ),
  endpoint("get", "/comments", ({ url }) => {
    const status = url.searchParams.get("status");
    return db()
      .comments.filter((comment) => !status || comment.status === status)
      .toSorted((a, b) => b.created_at.localeCompare(a.created_at));
  }),
  endpoint("post", "/comments/:id/approve", setCommentStatus("sent")),
  endpoint("post", "/comments/:id/skip", setCommentStatus("skipped")),
  endpoint("patch", "/comments/:id/reply", async ({ params, body }) =>
    Object.assign(
      find(db().comments, params.id),
      await body<Schema<"ReplyUpdate">>(),
    ),
  ),
];

const connections = [
  endpoint("get", "/connections", () => db().connections),
  endpoint("delete", "/connections/:id", ({ params }) => {
    const data = db();
    const { id } = find(data.connections, params.id);
    data.connections = data.connections.filter((item) => item.id !== id);
    return null;
  }),
  // The real address is the platform's. This one skips straight to the return.
  endpoint("get", "/oauth/:platform/start", ({ params }) => {
    const platform = params.platform as Platform;
    const data = db();
    const existing = data.connections.find((c) => c.platform === platform);
    if (existing) existing.status = "connected";
    else {
      data.connections.push({
        id: `acc-${platform}`,
        platform,
        status: "connected",
        account_name: "Kite & Co.",
        avatar_url: null,
        connected_at: new Date().toISOString(),
      });
    }
    save();
    return {
      authorization_url: `${window.location.origin}/app/connections?connected=${platform}`,
    };
  }),
];

const workspace = [
  endpoint("patch", "/workspace", async ({ user, body }) =>
    Object.assign(workspaceFor(user), await body<Schema<"WorkspaceUpdate">>()),
  ),
  endpoint("delete", "/workspace", () => {
    resetDatabase();
    return null;
  }),
  endpoint("get", "/workspace/members", ({ user }): Schema<"Member">[] => [
    {
      id: "member-1",
      name: user.name,
      email: user.email,
      role: "owner",
      status: "active",
    },
    ...db().members,
  ]),
  endpoint(
    "post",
    "/workspace/members",
    async ({ body }) => {
      const { email, role } = await body<Schema<"MemberInvite">>();
      if (db().members.some((member) => member.email === email)) {
        throw new Refusal(409, "That person is already in the workspace.");
      }
      const member: Schema<"Member"> = {
        id: newId("member"),
        name: email.split("@")[0],
        email,
        role,
        status: "invited",
      };
      db().members.push(member);
      return member;
    },
    201,
  ),
  endpoint("patch", "/workspace/members/:id", async ({ params, body }) =>
    Object.assign(
      find(db().members, params.id),
      await body<Schema<"MemberUpdate">>(),
    ),
  ),
  endpoint("delete", "/workspace/members/:id", ({ params }) => {
    const data = db();
    const { id } = find(data.members, params.id);
    data.members = data.members.filter((member) => member.id !== id);
    return null;
  }),
  endpoint("get", "/billing", () => db().billing),
];

export const handlers = [
  ...account,
  ...posts,
  ...flows,
  ...comments,
  ...connections,
  ...workspace,
];
