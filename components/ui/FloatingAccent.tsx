"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

/**
 * A decorative blob that drifts vertically as its parent section scrolls
 * through the viewport, at its own `speed` multiplier — asymmetric parallax
 * per docs/backlog-v2-inspiration-bucks-sauce.md ("Parallax asymétrique").
 */
export function FloatingAccent({ speed, className }: { speed: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !ref.current?.parentElement) return;
      gsap.to(ref.current, {
        yPercent: speed * 100,
        ease: "none",
        scrollTrigger: {
          trigger: ref.current.parentElement,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    { dependencies: [reducedMotion], scope: ref }
  );

  return <div ref={ref} aria-hidden="true" className={`pointer-events-none absolute -z-10 ${className ?? ""}`} />;
}
