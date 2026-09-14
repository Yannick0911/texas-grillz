"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { FloatingDish, type FloatingDishProps } from "@/components/three/FloatingDish";
import { useIsMobileViewport } from "@/lib/hooks/useIsMobileViewport";

// Desktop: burger sized/positioned to overlap the lower part of the Hero
// title, anchoring the two elements together (see docs/plan-refonte-visuelle-texas-grillz.md
// section 2). On mobile, the same world-space placement swallows the title
// entirely (narrower viewport = same object covers a much larger fraction of
// it), so it drops below the text stack instead of forcing the overlap.
// The dish layer is `position: fixed`, so it stays put on screen for however
// long the ScrollTrigger range stays active while the Hero's own text scrolls
// away underneath at normal speed. The burger's enlarged size means the full
// "top bottom" → "bottom top" range (the whole Hero height) keeps it on
// screen well past the point where the tagline/CTA scroll up into the same
// space, visually colliding with them. Ending the range shortly after load
// makes it fade out (via the existing opacity fade) before that collision,
// instead of the tagline/CTA ever having to move.
const BURGER_DESKTOP: FloatingDishProps = {
  modelPath: "/models/texas-monster-burger.glb",
  basePosition: [0, -0.15, 0],
  scale: 2.8,
  parallaxMultiplier: 0.55,
  sectionSelector: '[aria-label="Hero"]',
  scrollStart: "top bottom",
  scrollEnd: "top+=208 top",
  idleRotationSpeed: 0.12,
};

const BURGER_MOBILE: FloatingDishProps = {
  modelPath: "/models/texas-monster-burger.glb",
  basePosition: [0, -2.2, 0],
  scale: 1.2,
  parallaxMultiplier: 0.55,
  sectionSelector: '[aria-label="Hero"]',
  scrollStart: "top bottom",
  scrollEnd: "top+=150 top",
  idleRotationSpeed: 0.12,
};

const OTHER_DISHES: FloatingDishProps[] = [
  {
    // Scaled up per the plan, but its whole "top bottom" → "top top" window
    // (scrollY 1869–2769) sits entirely inside BurgerExplosion's GSAP pin
    // (spacer spans 969–2769, ending exactly at Catalogue's own top): that
    // pinned section's own background paints over the whole viewport for its
    // entire duration, in front of this fixed WebGL layer, regardless of the
    // dish's on-screen x/y. It is fully occluded for its entire visible
    // window — not a size/position problem, see the report for this task.
    modelPath: "/models/smokey-bbq-ribs.glb",
    basePosition: [-2.6, -0.8, -1.2],
    scale: 2,
    parallaxMultiplier: 0.6,
    sectionSelector: '[aria-label="Catalogue"]',
    scrollStart: "top bottom",
    scrollEnd: "top top",
    idleRotationSpeed: 0.12,
  },
  {
    modelPath: "/models/poulet-braise.glb",
    basePosition: [2.6, 0.6, -1.2],
    scale: 2,
    parallaxMultiplier: 0.6,
    sectionSelector: "[aria-label=\"Du grill à l'assiette\"]",
    scrollStart: "top bottom",
    scrollEnd: "top top",
    idleRotationSpeed: 0.12,
  },
];

const FALLBACK_IMAGES: Record<string, { src: string; alt: string; className: string }> = {
  "/models/texas-monster-burger.glb": {
    src: "/images/menu/texas-monster-burger.jpg",
    alt: "Texas Monster Burger",
    className: "left-1/2 top-[18%] h-40 w-40 -translate-x-1/2",
  },
  "/models/smokey-bbq-ribs.glb": {
    src: "/images/menu/smokey-bbq-ribs.jpg",
    alt: "Smokey BBQ Ribs",
    className: "left-[8%] top-[65%] h-28 w-28",
  },
  "/models/poulet-braise.glb": {
    src: "/images/menu/poulet-braise.jpg",
    alt: "Poulet braisé",
    className: "right-[8%] top-[80%] h-28 w-28",
  },
};

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function FloatingDishesLayer() {
  const [isVisible, setIsVisible] = useState(false);
  const [webglSupported] = useState<boolean | null>(() =>
    typeof document === "undefined" ? null : supportsWebGL()
  );
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobileViewport();
  const dishes = useMemo(
    () => [isMobile ? BURGER_MOBILE : BURGER_DESKTOP, ...OTHER_DISHES],
    [isMobile]
  );

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  if (webglSupported === false) {
    return (
      <div ref={sentinelRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
        {dishes.map((dish) => {
          const fallback = FALLBACK_IMAGES[dish.modelPath];
          return (
            <img
              key={dish.modelPath}
              src={fallback.src}
              alt={fallback.alt}
              className={`absolute rounded-full object-cover opacity-60 ${fallback.className}`}
            />
          );
        })}
      </div>
    );
  }

  return (
    <div ref={sentinelRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      {isVisible && webglSupported && (
        <Canvas
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true }}
          camera={{ position: [0, 0, 5], fov: 45 }}
          frameloop="demand"
        >
          <ambientLight intensity={0.85} />
          <directionalLight position={[-3, 2, 5]} intensity={1.8} color="#ff4500" />
          <directionalLight position={[2, 0, 4]} intensity={2.4} color="#fff4e0" />
          <Suspense fallback={null}>
            {dishes.map((dish) => (
              <FloatingDish key={dish.modelPath} {...dish} />
            ))}
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
