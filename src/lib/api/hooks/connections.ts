import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api, unwrap } from "@/lib/api/client";
import type { AccountPlatform } from "@/lib/accounts";

const connectionsKey = ["connections"] as const;

export function useConnections() {
  return useQuery({
    queryKey: connectionsKey,
    queryFn: () => unwrap(api.GET("/connections")),
  });
}

/** Asks for the platform's sign-in address, then leaves the app for it. */
export function useConnect() {
  return useMutation({
    mutationFn: (platform: AccountPlatform) =>
      unwrap(
        api.GET("/oauth/{platform}/start", { params: { path: { platform } } }),
      ),
    onSuccess: ({ authorization_url }) =>
      window.location.assign(authorization_url),
  });
}

export function useDisconnect() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      unwrap(api.DELETE("/connections/{id}", { params: { path: { id } } })),
    onSettled: () => client.invalidateQueries({ queryKey: connectionsKey }),
  });
}
