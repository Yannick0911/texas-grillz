"use client";

import { useEffect, useId, useState } from "react";

interface BraiseTitleProps {
  text: string;
}

export function BraiseTitle({ text }: BraiseTitleProps) {
  const maskId = useId();
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return (
    <h1 aria-label={text} role="heading" className="relative h-[18vw] max-h-56 w-full max-w-4xl">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <mask id={maskId}>
            <rect width="100%" height="100%" fill="black" />
            <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="central"
              className="font-clash"
              fontSize="72"
              fontWeight="700"
              fill="white"
            >
              {text}
            </text>
          </mask>
        </defs>
      </svg>
      <div
        aria-hidden="true"
        style={{ WebkitMaskImage: `url(#${maskId})`, maskImage: `url(#${maskId})` }}
        className="absolute inset-0"
      >
        {reducedMotion ? (
          <img src="/images/braise-poster.jpg" alt="" className="h-full w-full object-cover" />
        ) : (
          <video autoPlay muted loop playsInline className="h-full w-full object-cover">
            <source src="/loop-braise.mp4" type="video/mp4" />
          </video>
        )}
      </div>
    </h1>
  );
}
