import type { Schema } from "@/lib/api/types";

type Me = Schema<"Me">;

const isAdmin = ({ role }: Me) => role === "owner" || role === "admin";

/** These only decide what to show. The backend enforces the same rules. */
export const canEditPosts = (me: Me) => isAdmin(me) || me.role === "editor";

export const canApprove = (me: Me) => isAdmin(me) || me.role === "reviewer";

/** Whether this person's posts wait for a reviewer before they are scheduled. */
export const needsApproval = (me: Me) =>
  me.role === "editor" && me.workspace.approval_required;

/** The status a post gets when this person schedules it. */
export const scheduledStatus = (me: Me) =>
  needsApproval(me) ? "pending_approval" : "scheduled";
