"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { FloatingDish, type FloatingDishProps } from "@/components/three/FloatingDish";

const DISHES: FloatingDishProps[] = [
  {
    modelPath: "/models/texas-monster-burger.glb",
    basePosition: [0, 0.2, 0],
    parallaxMultiplier: 1.1,
    sectionSelector: '[aria-label="Hero"]',
    scrollStart: "top bottom",
    scrollEnd: "bottom top",
    idleRotationSpeed: 0.18,
  },
  {
    modelPath: "/models/smokey-bbq-ribs.glb",
    basePosition: [-2.6, -0.8, -1.2],
    parallaxMultiplier: 0.6,
    sectionSelector: '[aria-label="Catalogue"]',
    scrollStart: "top bottom",
    scrollEnd: "top top",
    idleRotationSpeed: 0.12,
  },
  {
    modelPath: "/models/poulet-braise.glb",
    basePosition: [2.6, 0.6, -1.2],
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
        {DISHES.map((dish) => {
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
            {DISHES.map((dish) => (
              <FloatingDish key={dish.modelPath} {...dish} />
            ))}
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}
