import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, unwrap } from "@/lib/api/client";
import type { Schema } from "@/lib/api/types";

const rulesKey = ["comment-rules"] as const;

export function useRules() {
  return useQuery({
    queryKey: rulesKey,
    queryFn: () => unwrap(api.GET("/comment-rules")),
  });
}

export function useCreateRule() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Schema<"CommentRuleInput">) =>
      unwrap(api.POST("/comment-rules", { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: rulesKey }),
  });
}

export function useUpdateRule() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...body
    }: Schema<"CommentRuleUpdate"> & { id: string }) =>
      unwrap(
        api.PATCH("/comment-rules/{id}", { params: { path: { id } }, body }),
      ),
    onSettled: () => client.invalidateQueries({ queryKey: rulesKey }),
  });
}
