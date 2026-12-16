import { useQuery } from "@tanstack/react-query";

import { api, unwrap } from "@/lib/api/client";
import { defaultLimits, type Platform, type PlatformLimits } from "@/lib/platforms";

/** The backend's limits, or the built-in ones until it answers. */
export function usePlatformLimits(): Record<Platform, PlatformLimits> {
  const { data } = useQuery({
    queryKey: ["platform-limits"],
    queryFn: () => unwrap(api.GET("/platforms/limits")),
    staleTime: Infinity,
    select: (limits): Record<Platform, PlatformLimits> => ({
      ...defaultLimits,
      ...Object.fromEntries(limits.map((item) => [item.platform, item])),
    }),
  });
  return data ?? defaultLimits;
}
