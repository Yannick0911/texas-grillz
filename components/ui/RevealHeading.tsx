"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/lib/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

export function RevealHeading({
  as: Tag = "h2",
  children,
  className,
}: {
  as?: ElementType<{ className?: string; children?: ReactNode }>;
  children: ReactNode;
  className?: string;
}) {
  const lineRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !lineRef.current) return;
      // gsap.set (not a raw inline style) establishes the hidden starting
      // point so GSAP is the sole owner of the transform — mixing a
      // manual `style.transform` with GSAP's own yPercent tracking makes
      // it append a second transform function instead of replacing it,
      // leaving the line permanently offset instead of revealed.
      gsap.set(lineRef.current, { yPercent: 100 });
      gsap.to(lineRef.current, {
        yPercent: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: lineRef.current,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });
    },
    { dependencies: [reducedMotion], scope: lineRef }
  );

  return (
    <Tag className={`overflow-hidden ${className ?? ""}`}>
      <span ref={lineRef} className="inline-block">
        {children}
      </span>
    </Tag>
  );
}
