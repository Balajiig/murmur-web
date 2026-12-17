import { endOfWeek, isWithinInterval, startOfWeek } from "date-fns";

import type { Schema } from "@/lib/api/types";
import type { AccountPlatform } from "@/lib/accounts";
import { ruleProblems } from "@/lib/comment-rules";
import { db, resetDatabase, save } from "@/mocks/database";
import {
  endpoint,
  find,
  newId,
  Refusal,
  type Context,
} from "@/mocks/endpoint";
import { allVariants, postHandlers, publishDue } from "@/mocks/post-handlers";
import type { MockUser } from "@/mocks/token";

function workspaceFor(user: MockUser): Schema<"Workspace"> {
  const data = db();
  data.workspace ??= {
    id: "ws-1",
    name: user.workspace,
    timezone: "Asia/Kolkata",
    approval_required: true,
  };
  return data.workspace;
}

function meFor(user: MockUser): Schema<"Me"> {
  const policy = db().policies[user.id] ?? user.policy;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    email_verified: user.verified,
    role: user.role,
    workspace: workspaceFor(user),
    policy_version_accepted: policy?.version ?? null,
    policy_accepted_at: policy?.at ?? null,
  };
}

const account = [
  endpoint(
    "get",
    "/me",
    ({ user }): Schema<"Me"> => meFor(user),
  ),
  endpoint("post", "/me/policy-acceptance", async ({ user, body }) => {
    const { version } = await body<Schema<"PolicyAcceptance">>();
    if (!version) throw new Refusal(400, "Say which version you accept.");
    db().policies[user.id] = { version, at: new Date().toISOString() };
    return meFor(user);
  }),
  endpoint("get", "/notifications", () => db().notifications),
  endpoint("get", "/dashboard/summary", (): Schema<"DashboardSummary"> => {
    publishDue();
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
      active_flows: db().flows.filter((f) => f.active).length,
    };
  }),
];

const setFlowActive =
  (active: boolean) =>
  ({ params }: Context) =>
    Object.assign(find(db().flows, params.id), {
      active,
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
        active: false,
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
  endpoint("post", "/flows/:id/activate", setFlowActive(true)),
  endpoint("post", "/flows/:id/deactivate", setFlowActive(false)),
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

function checkRule(rule: Schema<"CommentRuleInput">) {
  const [problem] = ruleProblems(rule);
  if (problem) throw new Refusal(422, problem);
}

const comments = [
  endpoint("get", "/comment-rules", () => db().rules),
  endpoint(
    "post",
    "/comment-rules",
    async ({ body }) => {
      const input = await body<Schema<"CommentRuleInput">>();
      checkRule(input);
      const rule: Schema<"CommentRule"> = {
        ...input,
        id: newId("rule"),
        created_at: new Date().toISOString(),
      };
      db().rules.push(rule);
      return rule;
    },
    201,
  ),
  endpoint("patch", "/comment-rules/:id", async ({ params, body }) => {
    const rule = find(db().rules, params.id);
    const changes = await body<Schema<"CommentRuleUpdate">>();
    checkRule({ ...rule, ...changes });
    return Object.assign(rule, changes);
  }),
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
    const platform = params.platform as AccountPlatform;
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
  endpoint("get", "/workspace", ({ user }) => workspaceFor(user)),
  endpoint("patch", "/workspace", async ({ user, body }) =>
    Object.assign(workspaceFor(user), await body<Schema<"WorkspaceUpdate">>()),
  ),
  endpoint("delete", "/workspace", () => {
    resetDatabase();
    return null;
  }),
  endpoint("get", "/members", ({ user }): Schema<"Member">[] => {
    const { id, name, email, role } = user;
    const others = db().members.filter((member) => member.id !== id);
    return [{ id, name, email, role, status: "active" }, ...others];
  }),
  endpoint(
    "post",
    "/members",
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
  endpoint("patch", "/members/:id", async ({ params, body }) =>
    Object.assign(
      find(db().members, params.id),
      await body<Schema<"MemberUpdate">>(),
    ),
  ),
  endpoint("delete", "/members/:id", ({ params }) => {
    const data = db();
    const { id } = find(data.members, params.id);
    data.members = data.members.filter((member) => member.id !== id);
    return null;
  }),
  endpoint("get", "/billing", () => db().billing),
  // The real address is the payment provider's.
  endpoint("post", "/billing/checkout", async ({ body }) => {
    Object.assign(db().billing, await body<Schema<"CheckoutRequest">>(), {
      status: "active",
    });
    return { checkout_url: `${window.location.origin}/app/settings` };
  }),
  endpoint("post", "/billing/cancel", () =>
    Object.assign(db().billing, { status: "cancelled" }),
  ),
];

export const handlers = [
  ...account,
  ...postHandlers,
  ...flows,
  ...comments,
  ...connections,
  ...workspace,
];
