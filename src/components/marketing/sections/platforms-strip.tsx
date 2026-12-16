import { Container } from "@/components/marketing/container";
import { PlatformIcon } from "@/components/platform-icon";
import { platformInfo, platforms } from "@/lib/platforms";

export function PlatformsStrip() {
  return (
    <section aria-label="Supported platforms" className="border-y py-8">
      <Container className="flex flex-col items-center justify-center gap-x-10 gap-y-5 text-muted-foreground lg:flex-row">
        <p className="text-sm">Publish to</p>
        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {platforms.map((platform) => (
            <li
              key={platform}
              className="flex items-center gap-2 text-lg font-semibold"
            >
              <PlatformIcon platform={platform} className="size-6" />
              {platformInfo[platform].label}
            </li>
          ))}
        </ul>
        <p className="text-sm">More platforms are coming</p>
      </Container>
    </section>
  );
}
