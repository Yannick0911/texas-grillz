"use client";

import { useRef, useSyncExternalStore } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(callback: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

export function GrillToPlate() {
  const containerRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLImageElement>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useGSAP(
    () => {
      if (reducedMotion || !containerRef.current || !plateRef.current) return;
      gsap.to(plateRef.current, {
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          pin: true,
        },
      });
    },
    { dependencies: [reducedMotion], scope: containerRef }
  );

  return (
    <section ref={containerRef} aria-label="Du grill à l'assiette" className="relative h-screen">
      <img
        src="/images/grill-to-plate/grill-state.jpg"
        alt="Viande sur la grille"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <img
        ref={plateRef}
        src="/images/grill-to-plate/plated-state.jpg"
        alt="Assiette dressée"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ opacity: reducedMotion ? 1 : 0 }}
      />
    </section>
  );
}
