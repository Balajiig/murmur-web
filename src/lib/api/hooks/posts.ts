import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { api, unwrap } from "@/lib/api/client";
import { dashboardKey } from "@/lib/api/hooks/dashboard";
import type { Schema } from "@/lib/api/types";
import type { Platform } from "@/lib/platforms";

export const postsKey = ["posts"] as const;

export interface PostFilter {
  /** UTC, ISO 8601. `to` is not included in the range. */
  from: string;
  to: string;
  platforms?: Platform[];
}

export function usePosts({ from, to, platforms = [] }: PostFilter) {
  return useQuery({
    queryKey: [...postsKey, "list", { from, to, platforms }],
    queryFn: () =>
      unwrap(
        api.GET("/posts", {
          params: { query: { from, to, "platform[]": platforms } },
        }),
      ),
    placeholderData: keepPreviousData,
  });
}

/** One post with all its variants, whatever the calendar is filtered to. */
export function usePost(id: string | null) {
  return useQuery({
    queryKey: [...postsKey, "detail", id],
    queryFn: () =>
      unwrap(api.GET("/posts/{id}", { params: { path: { id: id ?? "" } } })),
    enabled: id !== null,
  });
}

export function useCreatePost() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Schema<"PostCreate">) =>
      unwrap(api.POST("/posts", { body })),
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: postsKey }),
        client.invalidateQueries({ queryKey: dashboardKey }),
      ]),
  });
}

export function useCampaigns() {
  return useQuery({
    queryKey: ["campaigns"],
    queryFn: () => unwrap(api.GET("/campaigns")),
  });
}
