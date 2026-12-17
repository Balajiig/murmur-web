"use client";

import {
  noFilter,
  isFiltered,
  type CalendarFilter,
} from "@/components/calendar/filter";
import { FilterSelect } from "@/components/filter-select";
import { PlatformToggle } from "@/components/platform-toggle";
import { Button } from "@/components/ui/button";
import { accountInfo } from "@/lib/accounts";
import { useConnections } from "@/lib/api/hooks/connections";
import { useCampaigns } from "@/lib/api/hooks/posts";
import { platforms } from "@/lib/platforms";
import { postStatuses, statusInfo } from "@/lib/post-status";

interface CalendarFiltersProps {
  value: CalendarFilter;
  onChange: (value: CalendarFilter) => void;
}

export function CalendarFilters({ value, onChange }: CalendarFiltersProps) {
  const { data: accounts = [] } = useConnections();
  const { data: campaigns = [] } = useCampaigns();
  const change = (part: Partial<CalendarFilter>) =>
    onChange({ ...value, ...part });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role="group"
        aria-label="Platforms"
        className="flex flex-wrap gap-2 max-sm:w-full"
      >
        {platforms.map((platform) => {
          const on = value.platforms.includes(platform);
          return (
            <PlatformToggle
              key={platform}
              platform={platform}
              pressed={on}
              onClick={() =>
                change({
                  platforms: on
                    ? value.platforms.filter((item) => item !== platform)
                    : [...value.platforms, platform],
                })
              }
            />
          );
        })}
      </div>
      <FilterSelect
        label="Account"
        anyLabel="All accounts"
        value={value.account}
        onChange={(account) => change({ account })}
        options={accounts.map(({ id, account_name, platform }) => ({
          value: id,
          label: `${accountInfo[platform].label}: ${account_name}`,
        }))}
      />
      <FilterSelect
        label="Campaign"
        anyLabel="All campaigns"
        value={value.campaign}
        onChange={(campaign) => change({ campaign })}
        options={campaigns.map(({ id, name }) => ({ value: id, label: name }))}
      />
      <FilterSelect
        label="Status"
        anyLabel="Any status"
        value={value.status}
        onChange={(status) => change({ status })}
        options={postStatuses.map((status) => ({
          value: status,
          label: statusInfo[status].label,
        }))}
      />
      {isFiltered(value) && (
        <Button variant="ghost" size="sm" onClick={() => onChange(noFilter)}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
