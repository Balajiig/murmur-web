"use client";

import { useEffect, useRef } from "react";

const BIRDS_PER_RING = 55;

// Inner rings turn faster, which gives the vortex its drift. Radii are shares
// of the canvas width.
const rings = [
  { inner: 0.22, outer: 0.29, alpha: 0.75, duration: "70s" },
  { inner: 0.28, outer: 0.36, alpha: 0.55, duration: "100s" },
  { inner: 0.35, outer: 0.43, alpha: 0.4, duration: "140s" },
  { inner: 0.42, outer: 0.49, alpha: 0.25, duration: "190s" },
];

type Ring = (typeof rings)[number];

function drawRing(canvas: HTMLCanvasElement, ring: Ring, seeds: number[]) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ratio = Math.min(window.devicePixelRatio, 2);
  const size = canvas.clientWidth;
  canvas.width = size * ratio;
  canvas.height = size * ratio;
  context.scale(ratio, ratio);
  context.strokeStyle = getComputedStyle(canvas).color;
  context.lineCap = "round";
  context.lineWidth = Math.max(1.2, size * 0.0055);

  seeds.forEach((seed, index) => {
    const angle = ((index + seed) / seeds.length) * Math.PI * 2;
    // A second value from the same seed, so each bird keeps its place on resize.
    const spread = (seed * 97) % 1;
    const radius = (ring.inner + spread * (ring.outer - ring.inner)) * size;
    const x = size / 2 + Math.cos(angle) * radius;
    const y = size / 2 + Math.sin(angle) * radius;
    // Point along the orbit, tilted slightly inwards.
    const heading = angle + Math.PI / 2 + 0.22;
    const half = size * 0.007;
    const dx = Math.cos(heading) * half;
    const dy = Math.sin(heading) * half;
    context.globalAlpha = ring.alpha * (0.6 + seed * 0.4);
    context.beginPath();
    context.moveTo(x - dx, y - dy);
    context.lineTo(x + dx, y + dy);
    context.stroke();
  });
}

/**
 * Dashes drifting in a vortex around the orb. Each ring is drawn once and then
 * turned by CSS, so the motion costs no script time. It stays still when
 * reduced motion is on.
 */
export function Flock({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const canvases = Array.from(element.querySelectorAll("canvas"));
    const seeds = rings.map(() =>
      Array.from({ length: BIRDS_PER_RING }, () => Math.random()),
    );
    const observer = new ResizeObserver(() => {
      canvases.forEach((canvas, i) => drawRing(canvas, rings[i], seeds[i]));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden className={className}>
      {rings.map((ring) => (
        <canvas
          key={ring.duration}
          className="absolute inset-0 size-full motion-safe:animate-[spin_linear_infinite]"
          style={{ animationDuration: ring.duration }}
        />
      ))}
    </div>
  );
}
