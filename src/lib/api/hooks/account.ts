import { useQuery } from "@tanstack/react-query";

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
