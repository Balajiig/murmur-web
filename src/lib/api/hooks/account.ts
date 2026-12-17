import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, unwrap } from "@/lib/api/client";

export const meKey = ["me"] as const;

export function useMe() {
  return useQuery({
    queryKey: meKey,
    queryFn: () => unwrap(api.GET("/me")),
    staleTime: 5 * 60_000,
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => unwrap(api.GET("/notifications")),
    refetchInterval: 60_000,
  });
}

/** Records that the user accepts this version of the privacy policy. */
export function useAcceptPolicy() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (version: string) =>
      unwrap(api.POST("/me/policy-acceptance", { body: { version } })),
    onSuccess: (me) => client.setQueryData(meKey, me),
  });
}
