import { Container } from "@/components/marketing/container";
import { cn } from "@/lib/utils";

interface SectionProps {
  id?: string;
  /** Id of the heading that names the section. */
  labelledBy?: string;
  band?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Section({
  id,
  labelledBy,
  band,
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("defer-render py-16 sm:py-24", band && "bg-muted", className)}
    >
      <Container>{children}</Container>
    </section>
  );
}

interface SectionHeadingProps {
  id: string;
  title: string;
  intro?: string;
  as?: "h1" | "h2";
  className?: string;
}

export function SectionHeading({
  id,
  title,
  intro,
  as: Tag = "h2",
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <Tag
        id={id}
        className="font-display text-3xl leading-[1.08] tracking-display text-balance sm:text-5xl"
      >
        {title}
      </Tag>
      {intro && (
        <p className="mt-4 text-lg text-pretty text-muted-foreground">
          {intro}
        </p>
      )}
    </div>
  );
}
