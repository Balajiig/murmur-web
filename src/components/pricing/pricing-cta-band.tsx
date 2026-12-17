"use client";

import Image from "next/image";

import { ButtonLink } from "@/components/button-link";
import { Container } from "@/components/marketing/container";

export function PricingCtaBand({ href, onClick }: { href: string; onClick: () => void }) {
  return (
    <section aria-labelledby="pricing-cta-title" className="border-t py-20 text-center sm:py-28">
      <Container>
        <Image
          src="/brand/murmur-mark.svg"
          alt=""
          width={64}
          height={64}
          unoptimized
          className="mx-auto size-16"
        />
        <h2
          id="pricing-cta-title"
          className="mx-auto mt-6 max-w-3xl font-display text-4xl leading-[1.05] tracking-display text-balance sm:text-6xl"
        >
          Move your market <span className="text-primary">as one.</span>
        </h2>
        <ButtonLink href={href} onClick={onClick} size="lg" className="mt-10">
          Start free trial
        </ButtonLink>
      </Container>
    </section>
  );
}
