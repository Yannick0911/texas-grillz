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
  const wrapperRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLImageElement>(null);
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useGSAP(
    () => {
      if (reducedMotion || !wrapperRef.current || !plateRef.current) return;
      // Scrub-only (no `pin`): the visual "stays in place while it crossfades"
      // effect comes from native CSS `position: sticky` on the inner section
      // instead of GSAP's pin. GSAP's transform-based pin correctly tracks
      // scroll progress while active here, but leaves a stale `transform` on
      // the element after releasing it instead of clearing it — offsetting
      // the section from its real position for the rest of the page (a solid
      // gap where the crossfade should be). Sticky positioning needs no pin,
      // so there's nothing for GSAP to fail to clean up.
      gsap.to(plateRef.current, {
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
    },
    { dependencies: [reducedMotion], scope: wrapperRef }
  );

  return (
    <div ref={wrapperRef} className="relative h-[200vh]">
      <section
        aria-label="Du grill à l'assiette"
        className="sticky top-0 h-screen overflow-hidden"
      >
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
    </div>
  );
}
