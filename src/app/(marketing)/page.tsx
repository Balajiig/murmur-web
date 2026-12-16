import { ButtonLink } from "@/components/button-link";
import { Container } from "@/components/marketing/container";
import { site } from "@/lib/site";

// Opening section only. The full landing page is built in Phase 3.
export default function HomePage() {
  return (
    <Container className="py-24 text-center sm:py-32">
      <h1 className="font-display text-5xl leading-[1.02] tracking-display text-balance sm:text-7xl">
        Move your market <span className="text-primary">as one.</span>
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-lg text-pretty text-muted-foreground">
        {site.description}
      </p>
      <ButtonLink href="/signup" size="lg" className="mt-8">
        Start free
      </ButtonLink>
    </Container>
  );
}
