import { ExampleNote } from "@/components/marketing/panels/browser-frame";
import { PlatformIcon } from "@/components/platform-icon";
import { platformInfo, type Platform } from "@/lib/platforms";

const rates: { platform: Platform; rate: number; posts: number }[] = [
  { platform: "instagram", rate: 4.2, posts: 12 },
  { platform: "linkedin", rate: 6.1, posts: 9 },
  { platform: "youtube", rate: 3.4, posts: 4 },
];
const longest = Math.max(...rates.map((item) => item.rate));

export function EngagementPanel() {
  return (
    <figure className="rounded-xl border bg-card p-4 sm:p-6">
      <figcaption>
        <p className="font-semibold">Engagement rate by platform</p>
        <p className="mt-1 text-sm text-muted-foreground">Last 30 days</p>
      </figcaption>
      <ul className="mt-6 space-y-5">
        {rates.map(({ platform, rate, posts }) => {
          const { label, color } = platformInfo[platform];
          return (
            <li key={platform}>
              <div className="flex items-center gap-2 text-sm">
                <span className="contents" style={{ color }}>
                  <PlatformIcon platform={platform} />
                </span>
                <span className="font-medium">{label}</span>
                <span className="text-muted-foreground">{posts} posts</span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div
                  className="h-5 rounded-r-[4px]"
                  style={{
                    width: `${(rate / longest) * 82}%`,
                    backgroundColor: color,
                  }}
                />
                <span className="text-sm font-medium tabular-nums">
                  {rate}%
                </span>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 rounded-lg bg-muted p-3 text-sm">
        LinkedIn is pulling ahead. Move one more post there next week?
      </p>
      <ExampleNote className="mt-4" />
    </figure>
  );
}
