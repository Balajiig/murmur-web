import { useQuery } from "@tanstack/react-query";

import { api, unwrap } from "@/lib/api/client";

export const dashboardKey = ["dashboard"] as const;

export function useDashboardSummary() {
  return useQuery({
    queryKey: dashboardKey,
    queryFn: () => unwrap(api.GET("/dashboard/summary")),
  });
}
