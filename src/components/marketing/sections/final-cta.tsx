import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/button-link";
import { Container } from "@/components/marketing/container";
import { startHref } from "@/lib/site";

export function FinalCta() {
  return (
    <section
      aria-labelledby="cta-title"
      className="defer-render relative overflow-hidden bg-foreground py-20 text-center text-background sm:py-28"
    >
      <div
        aria-hidden
        className="absolute top-full left-1/2 size-[44rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[radial-gradient(circle,var(--primary)_0%,transparent_65%)] opacity-60 blur-3xl"
      />
      <Container className="relative">
        <Logo tone="white" className="mx-auto ml-auto sm:ml-auto" />
        <h2
          id="cta-title"
          className="mx-auto mt-6 max-w-4xl font-display text-4xl leading-[1.05] tracking-display text-balance sm:text-6xl"
        >
          Your content, moving as one. Starting today.
        </h2>
        <ButtonLink href={startHref} size="lg" className="mt-10">
          Start free
        </ButtonLink>
      </Container>
    </section>
  );
}
