import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, unwrap } from "@/lib/api/client";
import { dashboardKey } from "@/lib/api/hooks/dashboard";
import type { Schema } from "@/lib/api/types";

const commentsKey = ["comments"] as const;

/** The reply inbox. Checks for new comments every 20 seconds. */
export function useComments(status?: Schema<"CommentStatus">) {
  return useQuery({
    queryKey: [...commentsKey, status ?? "all"],
    queryFn: () =>
      unwrap(api.GET("/comments", { params: { query: { status } } })),
    refetchInterval: 20_000,
  });
}

function useRefreshComments() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: commentsKey }),
      client.invalidateQueries({ queryKey: dashboardKey }),
    ]);
}

export function useApproveComment() {
  const refresh = useRefreshComments();
  return useMutation({
    mutationFn: async ({ id, reply }: { id: string; reply?: string }) => {
      const params = { path: { id } };
      if (reply !== undefined) {
        await unwrap(
          api.PATCH("/comments/{id}/reply", {
            params,
            body: { drafted_reply: reply },
          }),
        );
      }
      return unwrap(api.POST("/comments/{id}/approve", { params }));
    },
    onSettled: refresh,
  });
}

export function useSkipComment() {
  const refresh = useRefreshComments();
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.POST("/comments/{id}/skip", { params: { path: { id } } })),
    onSettled: refresh,
  });
}
