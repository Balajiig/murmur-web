import { useMutation, useQueryClient } from "@tanstack/react-query";

import { api, unwrap } from "@/lib/api/client";
import { postsKey, useRefreshPosts } from "@/lib/api/hooks/posts";
import type { Schema } from "@/lib/api/types";

/** Shows the change at once, and takes it back if the server refuses. */
export function useUpdateVariant() {
  const client = useQueryClient();
  const refresh = useRefreshPosts();
  const lists = { queryKey: [...postsKey, "list"] };
  return useMutation({
    mutationFn: ({ id, ...body }: Schema<"VariantUpdate"> & { id: string }) =>
      unwrap(api.PATCH("/variants/{id}", { params: { path: { id } }, body })),
    onMutate: async ({ id, ...change }) => {
      await client.cancelQueries(lists);
      const before = client.getQueriesData<Schema<"Post">[]>(lists);
      client.setQueriesData<Schema<"Post">[]>(lists, (posts) =>
        posts?.map((post) => ({
          ...post,
          variants: post.variants.map((variant) =>
            variant.id === id ? { ...variant, ...change } : variant,
          ),
        })),
      );
      return { before };
    },
    onError: (_error, _change, context) => {
      for (const [key, posts] of context?.before ?? []) {
        client.setQueryData(key, posts);
      }
    },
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
