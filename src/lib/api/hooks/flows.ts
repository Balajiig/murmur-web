import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, unwrap } from "@/lib/api/client";
import { dashboardKey } from "@/lib/api/hooks/dashboard";
import type { Schema } from "@/lib/api/types";

const flowsKey = ["flows"] as const;

export function useFlows() {
  return useQuery({
    queryKey: [...flowsKey, "list"],
    queryFn: () => unwrap(api.GET("/flows")),
  });
}

export function useFlow(id: string) {
  return useQuery({
    queryKey: [...flowsKey, "detail", id],
    queryFn: () => unwrap(api.GET("/flows/{id}", { params: { path: { id } } })),
  });
}

export function useFlowRuns(id: string) {
  return useQuery({
    queryKey: [...flowsKey, "runs", id],
    queryFn: () =>
      unwrap(api.GET("/flows/{id}/runs", { params: { path: { id } } })),
  });
}

export function useCreateFlow() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: Schema<"FlowInput">) =>
      unwrap(api.POST("/flows", { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: flowsKey }),
  });
}

export function useSaveFlow() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: Schema<"FlowInput"> & { id: string }) =>
      unwrap(api.PUT("/flows/{id}", { params: { path: { id } }, body })),
    onSuccess: () => client.invalidateQueries({ queryKey: flowsKey }),
  });
}

export function useSetFlowActive() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      unwrap(
        api.POST(active ? "/flows/{id}/activate" : "/flows/{id}/deactivate", {
          params: { path: { id } },
        }),
      ),
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: flowsKey }),
        client.invalidateQueries({ queryKey: dashboardKey }),
      ]),
  });
}
