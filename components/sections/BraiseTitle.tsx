"use client";

import { useId, useSyncExternalStore } from "react";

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

interface BraiseTitleProps {
  text: string;
}

export function BraiseTitle({ text }: BraiseTitleProps) {
  const maskId = useId();
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  return (
    <h1
      aria-label={text}
      role="heading"
      className="relative h-32 w-full max-w-4xl overflow-hidden sm:h-40 md:h-[18vw] md:max-h-56"
    >
      <svg width="100%" height="100%" className="pointer-events-none absolute inset-0" aria-hidden="true">
        <defs>
          <mask id={maskId}>
            <rect width="100%" height="100%" fill="black" />
            <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="central"
              className="font-clash"
              fontSize="clamp(56px, 16vw, 120px)"
              fontWeight="700"
              fill="white"
              textLength="100%"
              lengthAdjust="spacingAndGlyphs"
            >
              {text}
            </text>
          </mask>
        </defs>
      </svg>
      <div
        aria-hidden="true"
        style={{
          WebkitMaskImage: `url(#${maskId})`,
          maskImage: `url(#${maskId})`,
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
        }}
        className="absolute inset-0"
      >
        {reducedMotion ? (
          <img src="/images/braise-poster.jpg" alt="" className="h-full w-full object-cover object-[50%_85%]" />
        ) : (
          <video autoPlay muted loop playsInline className="h-full w-full object-cover object-[50%_85%]">
            <source src="/loop-braise.mp4" type="video/mp4" />
          </video>
        )}
      </div>
    </h1>
  );
}
