import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api, unwrap } from "@/lib/api/client";
import { dashboardKey } from "@/lib/api/hooks/dashboard";
import { postsKey } from "@/lib/api/hooks/posts";
import type { Schema } from "@/lib/api/types";

function useRefreshPosts() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: postsKey }),
      client.invalidateQueries({ queryKey: dashboardKey }),
    ]);
}

export function useUpdateVariant() {
  const refresh = useRefreshPosts();
  return useMutation({
    mutationFn: ({ id, ...body }: Schema<"VariantUpdate"> & { id: string }) =>
      unwrap(api.PATCH("/variants/{id}", { params: { path: { id } }, body })),
    onSettled: refresh,
  });
}

export function useRetryVariant() {
  const refresh = useRefreshPosts();
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.POST("/variants/{id}/retry", { params: { path: { id } } })),
    onSettled: refresh,
  });
}

/** Suggests a rewrite for the variant's platform. Nothing is saved. */
export function useAdaptVariant() {
  return useMutation({
    mutationFn: ({ id, ...body }: Schema<"AdaptRequest"> & { id: string }) =>
      unwrap(
        api.POST("/variants/{id}/ai-adapt", { params: { path: { id } }, body }),
      ),
  });
}
