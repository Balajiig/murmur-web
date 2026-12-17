import Image from "next/image";

import { Container } from "@/components/marketing/container";

export function Story() {
  return (
    <section
      aria-labelledby="story-title"
      className="defer-render border-b pt-4 pb-20 text-center sm:pb-28"
    >
      <Container className="max-w-3xl">
        <Image
          src="/brand/murmur-mark.svg"
          alt=""
          width={400}
          height={400}
          unoptimized
          className="mx-auto size-56 sm:size-72"
        />
        <h2
          id="story-title"
          className="font-display text-3xl leading-[1.08] tracking-display text-balance sm:text-5xl"
        >
          Named after a murmuration
        </h2>
        <p className="mt-6 text-lg leading-8 text-pretty sm:text-xl sm:leading-9">
          At dusk, thousands of starlings fly as one shape. No bird leads. Each
          one follows its neighbours, and the whole flock turns in a moment.
          Murmur does the same for your content: one idea, every platform,
          changing direction together.
        </p>
      </Container>
    </section>
  );
}
