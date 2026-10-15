"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { COURBE, DUREE } from "@/lib/motion-tokens";

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only activate cursor for devices with mouse/trackpad pointer
    const hasPointer = window.matchMedia("(pointer: fine)").matches;
    if (!hasPointer || prefersReducedMotion()) return;

    const cursor = cursorRef.current;
    if (!cursor) return;

    // Center pivot
    gsap.set(cursor, { xPercent: -50, yPercent: -50, opacity: 0, scale: 1 });

    const xTo = gsap.quickTo(cursor, "x", { duration: DUREE.eclair, ease: COURBE.entree });
    const yTo = gsap.quickTo(cursor, "y", { duration: DUREE.eclair, ease: COURBE.entree });

    let isHoveringInteractive = false;
    let isVisible = false;

    const onMouseMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      if (!isVisible) {
        isVisible = true;
        gsap.to(cursor, { opacity: 1, duration: DUREE.eclair });
      }
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest("a, button, [role='button'], input, select, textarea, .interactive-cursor");
      if (interactive && !isHoveringInteractive) {
        isHoveringInteractive = true;
        gsap.to(cursor, {
          scale: 4.2,
          duration: DUREE.eclair,
          ease: COURBE.douce,
        });
      }
    };

    const onMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest("a, button, [role='button'], input, select, textarea, .interactive-cursor");
      if (interactive && isHoveringInteractive) {
        isHoveringInteractive = false;
        gsap.to(cursor, {
          scale: 1,
          duration: DUREE.eclair,
          ease: COURBE.douce,
        });
      }
    };

    const onMouseLeave = () => {
      isVisible = false;
      gsap.to(cursor, { opacity: 0, duration: DUREE.eclair });
    };

    const onMouseEnter = () => {
      isVisible = true;
      gsap.to(cursor, { opacity: 1, duration: DUREE.eclair });
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseover", onMouseOver);
    window.addEventListener("mouseout", onMouseOut);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseover", onMouseOver);
      window.removeEventListener("mouseout", onMouseOut);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      data-testid="custom-cursor"
      className="pointer-events-none fixed top-0 left-0 z-[9999] h-3 w-3 rounded-full bg-white mix-blend-difference will-change-transform opacity-0 [@media(pointer:coarse)]:hidden"
      style={{
        boxShadow: "0 0 10px 2px #ff4500, 0 0 20px 4px #ff5722, 0 0 3px 1px #fff",
        filter: "blur(0.6px)",
      }}
      aria-hidden="true"
    />
  );
}
