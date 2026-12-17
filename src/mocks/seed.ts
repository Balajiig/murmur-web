import { addDays, format, setHours, setMinutes, startOfDay, subHours } from "date-fns";

import type { Schema } from "@/lib/api/types";
import { publicApiUrl } from "@/lib/env";
import { platformInfo, type Platform } from "@/lib/platforms";

type Post = Schema<"Post">;
type Variant = Schema<"PostVariant">;

export interface Database {
  workspace: Schema<"Workspace"> | null;
  posts: Post[];
  /** When each publishing variant started, by variant id. */
  publishing: Record<string, number>;
  campaigns: Schema<"Campaign">[];
  flows: Schema<"Flow">[];
  runs: Record<string, Schema<"FlowRun">[]>;
  rules: Schema<"CommentRule">[];
  comments: Schema<"Comment">[];
  connections: Schema<"Connection">[];
  notifications: Schema<"Notification">[];
  members: Schema<"Member">[];
  billing: Schema<"Billing">;
  /** Privacy policy acceptances since signup, by user id. */
  policies: Record<string, { version: string; at: string }>;
}

const accounts: Record<Platform, string> = {
  instagram: "acc-instagram",
  linkedin: "acc-linkedin",
  youtube: "acc-youtube",
};

/** Days from today, hour, title, campaign, platforms, caption. */
type Row = [number, number, string, string | null, Platform[], string];

const rows: Row[] = [
  [-12, 10, "Why we started Kite", null, ["linkedin"], "Three years ago we ran our first campaign from a kitchen table. Here is what has changed, and what has not."],
  [-9, 12, "Studio tour", null, ["instagram", "youtube"], "Come and see where the work happens. Coffee first, colour grading second."],
  [-6, 9, "Five caption mistakes", "camp-tips", ["instagram", "linkedin"], "We reviewed a hundred captions. These five mistakes came up again and again."],
  [-4, 18, "Client story: Tara Textiles", null, ["youtube", "linkedin"], "How a family business moved its catalogue online in six weeks."],
  [-2, 11, "Ask us anything", null, ["instagram"], "Drop your content questions below. We will answer the best ones on Friday."],
  [-1, 17, "Reel: batch a week in an hour", "camp-tips", ["instagram", "youtube"], "One hour, one tripod, seven posts. This is the exact order we shoot in."],
  [0, 20, "Festive launch teaser", "camp-festive", ["instagram", "linkedin"], "Something new is landing this week. Keep an eye on this space."],
  [1, 10, "Festive launch", "camp-festive", ["instagram", "linkedin", "youtube"], "It is here. Our festive content kit is open for bookings from today."],
  [2, 9, "Hiring: content strategist", null, ["linkedin"], "We are looking for someone who likes spreadsheets as much as storyboards."],
  [4, 12, "Carousel: plan a month", "camp-tips", ["instagram", "linkedin"], "Swipe for the planning sheet we use with every client."],
  [6, 18, "Festive kit walkthrough", "camp-festive", ["youtube"], "A full look inside the kit, with chapters so you can skip ahead."],
  [8, 11, "Behind the festive shoot", "camp-festive", ["instagram"], "Two days, four sets and one very patient dog."],
  [11, 10, "What we learned this quarter", null, ["linkedin"], "The posts that worked, the ones that did not, and what we will change."],
  [15, 12, "Year-end thank you", null, ["instagram", "linkedin"], "To every client, partner and follower: thank you for this year."],
];

const suffix: Record<Platform, string> = {
  instagram: "\n\n#contentmarketing #smallbusiness",
  linkedin: "\n\nWhat would you add?",
  youtube: "\n\nSubscribe for a new video every week.",
};

const pendingPost = 8;

const hues = ["#d9461a", "#f0a58d", "#a8320f", "#525252"];

/** A plain drawing, so that no photo of a real person or place is needed. */
function seedMedia(platform: Platform, index: number): Variant["media"] {
  if (platform === "linkedin") return [];
  if (platform === "youtube") {
    return [
      {
        url: `${publicApiUrl}/mock-upload/seed/video-${index}.mp4`,
        type: "video",
        width: 1920,
        height: 1080,
        duration_s: 94,
      },
    ];
  }
  const color = hues[index % hues.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#fdede6"/><circle cx="${3 + (index % 4)}" cy="5" r="3.2" fill="${color}"/></svg>`;
  return [
    {
      url: `data:image/svg+xml,${encodeURIComponent(svg)}`,
      type: "image",
      width: 1080,
      height: 1080,
    },
  ];
}

function seedPosts(now: Date): Post[] {
  return rows.map(([day, hour, title, campaign, platforms, caption], i) => {
    const base = setMinutes(setHours(startOfDay(addDays(now, day)), hour), 0);
    const id = `post-${i + 1}`;
    const variants = platforms.map((platform, j): Variant => {
      const at = setMinutes(base, j * 30);
      const past = at < now;
      const failed = (i === 5 && platform === "youtube") || i === 4;
      const draft = i === 9 && platform === "linkedin";
      const pending = i === pendingPost;
      return {
        id: `${id}-${platform}`,
        platform,
        account_id: accounts[platform],
        caption: caption + suffix[platform],
        ...(platform === "youtube" && { title }),
        media: seedMedia(platform, i),
        scheduled_at: at.toISOString(),
        status: failed
          ? "failed"
          : past
            ? "published"
            : draft
              ? "draft"
              : pending
                ? "pending_approval"
                : "scheduled",
        ...(failed && {
          error:
            platform === "youtube"
              ? "Murmur has lost access to this account. Reconnect it, then retry."
              : "Instagram did not answer in time. Retry in a few minutes.",
        }),
        ...(past &&
          !failed && { permalink: `https://example.com/${platform}/${id}` }),
      };
    });
    return {
      id,
      workspace_id: "ws-1",
      created_by: pendingPost === i ? "member-3" : "member-1",
      title,
      base_caption: caption,
      ...(campaign && { campaign_id: campaign }),
      variants,
    };
  });
}

function seedFlows(now: Date): Schema<"Flow">[] {
  const node = (
    id: string,
    type: Schema<"FlowNodeType">,
    x: number,
    y: number,
    kind: string,
    config: Schema<"FlowNode">["data"]["config"] = {},
  ): Schema<"FlowNode"> => ({
    id,
    type,
    position: { x, y },
    data: { kind, config },
  });
  const edge = (source: string, target: string, sourceHandle?: "yes" | "no") => ({
    id: `${source}-${target}`,
    source,
    target,
    ...(sourceHandle && { sourceHandle }),
  });
  const ago = (hours: number) => subHours(now, hours).toISOString();

  return [
    {
      id: "flow-1",
      name: "Recycle winners",
      active: true,
      last_run_at: ago(5),
      updated_at: ago(80),
      nodes: [
        node("n1", "trigger", 200, 0, "post_published"),
        node("n2", "wait", 200, 130, "duration", { hours: 24 }),
        node("n3", "condition", 200, 260, "engagement", { above: "median" }),
        node("n4", "action", 40, 410, "cross_post", { platform: "linkedin" }),
        node("n5", "action", 360, 410, "rewrite_reschedule", { days: 7 }),
      ],
      edges: [
        edge("n1", "n2"),
        edge("n2", "n3"),
        edge("n3", "n4", "yes"),
        edge("n3", "n5", "no"),
      ],
    },
    {
      id: "flow-2",
      name: "Lead capture from comments",
      active: true,
      last_run_at: ago(1),
      updated_at: ago(200),
      nodes: [
        node("n1", "trigger", 200, 0, "new_comment"),
        node("n2", "condition", 200, 130, "comment_contains", {
          keyword: "price",
        }),
        node("n3", "action", 40, 280, "send_dm", {
          message: "Thanks for asking! Here is our price list.",
        }),
        node("n4", "action", 360, 280, "notify_slack", {
          channel: "#social",
        }),
      ],
      edges: [edge("n1", "n2"), edge("n2", "n3", "yes"), edge("n2", "n4", "no")],
    },
    {
      id: "flow-3",
      name: "Launch week",
      active: false,
      last_run_at: null,
      updated_at: ago(30),
      nodes: [
        node("n1", "trigger", 200, 0, "schedule", { time: "09:00" }),
        node("n2", "action", 200, 130, "cross_post", { platform: "youtube" }),
      ],
      edges: [edge("n1", "n2")],
    },
  ];
}

function seedRuns(now: Date): Database["runs"] {
  const at = (hours: number) => subHours(now, hours).toISOString();
  return {
    "flow-1": [
      {
        id: "run-1",
        status: "running",
        started_at: at(5),
        finished_at: null,
        steps: [
          { node_id: "n1", label: "Post published", status: "done" },
          { node_id: "n2", label: "Wait 24 hours", status: "waiting" },
        ],
      },
      {
        id: "run-2",
        status: "succeeded",
        started_at: at(100),
        finished_at: at(76),
        steps: [
          { node_id: "n1", label: "Post published", status: "done" },
          { node_id: "n2", label: "Wait 24 hours", status: "done" },
          { node_id: "n3", label: "Engagement above median", status: "done", detail: "Yes" },
          { node_id: "n4", label: "Cross-post", status: "done" },
        ],
      },
      {
        id: "run-3",
        status: "failed",
        started_at: at(170),
        finished_at: at(146),
        steps: [
          { node_id: "n1", label: "Post published", status: "done" },
          { node_id: "n2", label: "Wait 24 hours", status: "done" },
          { node_id: "n3", label: "Engagement above median", status: "failed", detail: "Instagram did not return insights." },
        ],
      },
    ],
    "flow-2": [
      {
        id: "run-4",
        status: "succeeded",
        started_at: at(1),
        finished_at: at(1),
        steps: [
          { node_id: "n1", label: "New comment", status: "done" },
          { node_id: "n2", label: "Comment contains price", status: "done", detail: "No" },
          { node_id: "n4", label: "Notify Slack", status: "done" },
        ],
      },
    ],
  };
}

function seedRules(now: Date): Schema<"CommentRule">[] {
  const created_at = addDays(now, -20).toISOString();
  return [
    {
      id: "rule-1",
      name: "Answer questions",
      active: true,
      platforms: ["instagram", "linkedin"],
      scope: { type: "all_posts" },
      trigger: "comment",
      match: { type: "question" },
      reply: {
        mode: "ai",
        tone: "Friendly",
        guidance: "Keep it under two sentences. Never promise a date.",
      },
      approval: "review",
      limits: { max_per_hour: 10, delay_seconds: [60, 300] },
      created_at,
    },
    {
      id: "rule-2",
      name: "Price requests",
      active: true,
      platforms: ["instagram"],
      scope: { type: "campaign", campaign_id: "camp-festive" },
      trigger: "comment",
      match: { type: "keyword", keywords: ["price", "cost", "rate"] },
      reply: {
        mode: "template",
        templates: [
          "Hi {first_name}, thanks for asking! The price list is in our bio.",
          "Thanks {first_name}! We have just sent you the details.",
        ],
      },
      approval: "auto",
      limits: { max_per_hour: 20, delay_seconds: [30, 180] },
      created_at,
    },
    {
      id: "rule-3",
      name: "Thank everyone",
      active: false,
      platforms: ["linkedin"],
      scope: { type: "all_posts" },
      trigger: "comment",
      match: { type: "any" },
      reply: { mode: "template", templates: ["Thank you, {first_name}!"] },
      approval: "review",
      limits: { max_per_hour: 5, delay_seconds: [120, 600] },
      created_at,
    },
    {
      id: "rule-4",
      name: "Answer mentions on X",
      active: false,
      platforms: ["x"],
      scope: { type: "all_posts" },
      trigger: "mention",
      match: { type: "question" },
      reply: {
        mode: "ai",
        tone: "Friendly",
        guidance: "Answer the question in one sentence. No links.",
      },
      approval: "review",
      limits: {
        max_per_hour: 5,
        delay_seconds: [120, 600],
        max_replies_per_interaction: 1,
      },
      created_at,
    },
  ];
}

function seedComments(now: Date): Schema<"Comment">[] {
  type Line = [
    Schema<"CommentPlatform">,
    string,
    string,
    number,
    1 | 2,
    string,
    Schema<"CommentStatus">,
    number,
  ];
  const lines: Line[] = [
    ["instagram", "Meera", "Which tripod is that? Mine wobbles.", 6, 1, "Good eye! It is a simple travel tripod. Hang your bag from the centre hook and the wobble goes.", "pending", 0.4],
    ["instagram", "Rohan", "What is the price for a monthly plan?", 6, 2, "Hi Rohan, thanks for asking! The price list is in our bio.", "pending", 1.2],
    ["linkedin", "Fatima", "Do you offer this for non-profits?", 4, 1, "We do, and we would love to hear about your work. Could you send us a message?", "pending", 3],
    ["instagram", "Dev", "How long does the whole batch take to edit?", 6, 1, "Usually about two hours once the shots are sorted.", "pending", 5],
    ["linkedin", "Sunita", "Is there a template for number three?", 3, 1, "There is. Look for the planning sheet in next week's carousel.", "sent", 26],
    ["instagram", "Arjun", "Cost for a single reel?", 5, 2, "Thanks Arjun! We have just sent you the details.", "sent", 30],
    ["instagram", "Nila", "Can you share the music?", 2, 1, "It is from a stock library, so we cannot share the file itself.", "skipped", 70],
    ["linkedin", "Kabir", "How did you measure the results?", 4, 1, "We compared enquiries in the six weeks before and after.", "failed", 50],
  ];
  const ruleNames = { 1: "Answer questions", 2: "Price requests" };
  return lines.map(
    ([platform, author_name, text, post, rule, reply, status, hours], i) => ({
      id: `comment-${i + 1}`,
      platform,
      author_name,
      text,
      post_id: `post-${post}`,
      post_title: rows[post - 1][2],
      rule_id: `rule-${rule}`,
      rule_name: ruleNames[rule],
      drafted_reply: reply,
      status,
      created_at: subHours(now, hours).toISOString(),
    }),
  );
}

/** Example data placed around the current date, so no screen looks stale. */
export function createDatabase(now = new Date()): Database {
  const ago = (hours: number) => subHours(now, hours).toISOString();
  const day = (offset: number) => format(addDays(now, offset), "yyyy-MM-dd");
  return {
    workspace: null,
    posts: seedPosts(now),
    publishing: {},
    campaigns: [
      { id: "camp-festive", name: "Festive launch", goal: "Bookings for the festive content kit", starts_on: day(0), ends_on: day(14) },
      { id: "camp-tips", name: "Weekly tips", goal: "Stay useful between launches", starts_on: day(-30), ends_on: day(60) },
    ],
    flows: seedFlows(now),
    runs: seedRuns(now),
    rules: seedRules(now),
    policies: {},
    comments: seedComments(now),
    connections: [
      { id: "acc-instagram", platform: "instagram", status: "connected", account_name: "@kiteandco", avatar_url: null, connected_at: ago(900) },
      { id: "acc-linkedin", platform: "linkedin", status: "connected", account_name: "Kite & Co.", avatar_url: null, connected_at: ago(880) },
      { id: "acc-linkedin-asha", platform: "linkedin", status: "connected", account_name: "Asha Rao (personal)", avatar_url: null, connected_at: ago(700) },
      { id: "acc-youtube", platform: "youtube", status: "expired", account_name: "Kite & Co. Studio", avatar_url: null, connected_at: ago(2400) },
    ],
    notifications: [
      { id: "note-1", title: `A post failed on ${platformInfo.youtube.label}`, read: false, created_at: ago(3), href: "/app/calendar" },
      { id: "note-2", title: "4 replies are waiting for you", read: false, created_at: ago(5), href: "/app/comments" },
      { id: "note-3", title: "YouTube needs to be reconnected", read: true, created_at: ago(28), href: "/app/connections" },
    ],
    members: [
      { id: "member-2", name: "Vikram Shah", email: "vikram@murmur.test", role: "admin", status: "active" },
      { id: "member-3", name: "Leela Nair", email: "editor@murmur.test", role: "editor", status: "active" },
    ],
    billing: {
      plan: "Growth",
      cycle: "monthly",
      status: "active",
      renews_at: addDays(now, 17).toISOString(),
      invoices: [
        { id: "inv-2", number: "MUR-0002", issued_at: addDays(now, -13).toISOString(), amount_inr: 1000, status: "paid", pdf_url: null },
        { id: "inv-1", number: "MUR-0001", issued_at: addDays(now, -43).toISOString(), amount_inr: 1000, status: "paid", pdf_url: null },
      ],
    },
  };
}
