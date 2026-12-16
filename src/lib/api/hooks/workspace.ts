import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, unwrap } from "@/lib/api/client";
import { meKey } from "@/lib/api/hooks/account";
import type { Schema } from "@/lib/api/types";

const membersKey = ["members"] as const;

export function useUpdateWorkspace() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Schema<"WorkspaceUpdate">) =>
      unwrap(api.PATCH("/workspace", { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: meKey }),
  });
}

export function useDeleteWorkspace() {
  return useMutation({
    mutationFn: () => unwrap(api.DELETE("/workspace")),
  });
}

export function useMembers() {
  return useQuery({
    queryKey: membersKey,
    queryFn: () => unwrap(api.GET("/workspace/members")),
  });
}

export function useInviteMember() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Schema<"MemberInvite">) =>
      unwrap(api.POST("/workspace/members", { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: membersKey }),
  });
}

export function useUpdateMember() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: Schema<"MemberUpdate"> & { id: string }) =>
      unwrap(
        api.PATCH("/workspace/members/{id}", {
          params: { path: { id } },
          body,
        }),
      ),
    onSettled: () => client.invalidateQueries({ queryKey: membersKey }),
  });
}

export function useRemoveMember() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(
        api.DELETE("/workspace/members/{id}", { params: { path: { id } } }),
      ),
    onSettled: () => client.invalidateQueries({ queryKey: membersKey }),
  });
}

export function useBilling() {
  return useQuery({
    queryKey: ["billing"],
    queryFn: () => unwrap(api.GET("/billing")),
  });
}
