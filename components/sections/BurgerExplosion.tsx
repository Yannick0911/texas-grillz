"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FloatingAccent } from "@/components/ui/FloatingAccent";

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 45;
const frameUrl = (frame: number) => `/sequence-burger-alpha/burger_${String(frame).padStart(3, "0")}.webp`;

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

export function BurgerExplosion() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  useEffect(() => {
    if (reducedMotion) return;
    let cancelled = false;
    let loadedCount = 0;
    const images: HTMLImageElement[] = [];

    for (let frame = 1; frame <= FRAME_COUNT; frame += 1) {
      const image = new Image();
      image.src = frameUrl(frame);
      image.onload = () => {
        loadedCount += 1;
        if (loadedCount === FRAME_COUNT && !cancelled) setImagesLoaded(true);
      };
      images.push(image);
    }

    imagesRef.current = images;
    return () => {
      cancelled = true;
    };
  }, [reducedMotion]);

  const drawFrame = (frame: number) => {
    const canvas = canvasRef.current;
    const image = imagesRef.current[frame - 1];
    if (!canvas || !image || !image.complete) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    context.drawImage(image, 0, 0);
  };

  useEffect(() => {
    if (imagesLoaded) drawFrame(1);
  }, [imagesLoaded]);

  useGSAP(
    () => {
      if (reducedMotion || !imagesLoaded || !containerRef.current) return;
      const proxy = { frame: 1 };
      gsap.to(proxy, {
        frame: FRAME_COUNT,
        ease: "none",
        onUpdate: () => drawFrame(Math.round(proxy.frame)),
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          pin: true,
        },
      });
    },
    { dependencies: [imagesLoaded, reducedMotion], scope: containerRef }
  );

  return (
    <section
      ref={containerRef}
      aria-label="Explosion du burger"
      className="relative h-screen overflow-hidden bg-[radial-gradient(ellipse_at_center,var(--color-background-alt)_0%,var(--color-background)_70%)]"
    >
      <FloatingAccent
        speed={0.3}
        className="left-[15%] top-[20%] h-64 w-64 rounded-full bg-[radial-gradient(circle,var(--color-accent-braise)_0%,transparent_70%)] opacity-15 blur-3xl"
      />
      {reducedMotion ? (
        <img
          src={frameUrl(FRAME_COUNT)}
          alt="Texas Monster Burger, ingrédients séparés"
          className="h-full w-full scale-[1.74] -rotate-3 object-contain"
        />
      ) : (
        <canvas
          ref={canvasRef}
          aria-label="Texas Monster Burger, ingrédients séparés"
          className="h-full w-full scale-[1.74] -rotate-3 object-contain"
        />
      )}
    </section>
  );
}
