"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const FlowCanvas = dynamic(
  () => import("@/components/marketing/panels/flow-canvas"),
  { ssr: false },
);

/** Loads React Flow only when the panel is about to scroll into view. */
export function FlowPanel() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <figure className="overflow-hidden rounded-xl border bg-card">
      <figcaption className="sr-only">
        An example flow. When a post is published, wait 24 hours. If its
        engagement is above the median, cross-post it. If not, rewrite and
        reschedule it.
      </figcaption>
      <div ref={ref} aria-hidden className="h-[30rem]">
        {near && <FlowCanvas />}
      </div>
    </figure>
  );
}
