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
import type { PostStatus } from "@/lib/post-status";

export const postsKey = ["posts"] as const;

export interface PostFilter {
  /** UTC, ISO 8601. `to` is not included in the range. */
  from: string;
  to: string;
  platforms?: Platform[];
  campaign?: string;
  status?: PostStatus;
}

type Post = Schema<"Post">;

/** Publishing takes seconds, so watch it closely until it is over. */
const pollEvery = (posts: Post[] | undefined) =>
  posts?.some((post) =>
    post.variants.some(({ status }) => status === "publishing"),
  )
    ? 2_000
    : 60_000;

export function usePosts(filter: PostFilter | null) {
  return useQuery({
    queryKey: [...postsKey, "list", filter],
    queryFn: () => {
      const { from = "", to = "", platforms, campaign, status } = filter ?? {};
      return unwrap(
        api.GET("/posts", {
          params: {
            query: { from, to, "platform[]": platforms, campaign, status },
          },
        }),
      );
    },
    enabled: filter !== null,
    refetchInterval: ({ state }) => pollEvery(state.data),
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
    refetchInterval: ({ state }) =>
      pollEvery(state.data ? [state.data] : undefined),
  });
}

export function useRefreshPosts() {
  const client = useQueryClient();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: postsKey }),
      client.invalidateQueries({ queryKey: dashboardKey }),
    ]);
}

/** Creates the post, or updates it when it already has an id. */
export function useSavePost() {
  const refresh = useRefreshPosts();
  return useMutation({
    mutationFn: ({ id, ...body }: Schema<"PostCreate"> & { id?: string }) =>
      id === undefined
        ? unwrap(api.POST("/posts", { body }))
        : unwrap(
            api.PATCH("/posts/{id}", {
              params: { path: { id } },
              // Null takes the post out of its campaign.
              body: { ...body, campaign_id: body.campaign_id ?? null },
            }),
          ),
    onSuccess: refresh,
  });
}

export function useDeletePost() {
  const client = useQueryClient();
  const refresh = useRefreshPosts();
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.DELETE("/posts/{id}", { params: { path: { id } } })),
    onSuccess: (_, id) => {
      client.removeQueries({ queryKey: [...postsKey, "detail", id] });
      return refresh();
    },
  });
}

export function useCampaigns() {
  return useQuery({
    queryKey: ["campaigns"],
    queryFn: () => unwrap(api.GET("/campaigns")),
  });
}
