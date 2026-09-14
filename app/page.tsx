"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MenuHorizontal } from "@/components/sections/MenuHorizontal";
import { ClimaxBurger3D } from "@/components/sections/ClimaxBurger3D";
import { Loader } from "@/components/ui/Loader";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const FRAME_COUNT = 45;
const frameUrl = (i: number) =>
  `/sequence-burger-alpha/burger_${String(i).padStart(3, "0")}.webp`;

// Ingredient annotations appearing behind / around the title during max explosion
const ANNOTATIONS = [
  { text: "Double steak haché 180 g", x: "8%", y: "28%" },
  { text: "Cheddar affiné fondant", x: "76%", y: "22%" },
  { text: "Bacon fumé croustillant", x: "12%", y: "72%" },
];

// ---------------------------------------------------------------------------
// Home — Hero (Pure 2D massive background explosion) + Act 3 + Act 4
// ---------------------------------------------------------------------------
export default function Home() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const canvas2DRef = useRef<HTMLDivElement>(null);
  const annotationsRef = useRef<(HTMLDivElement | null)[]>([]);

  const [framesReady, setFramesReady] = useState(false);
  const [isAppReady, setIsAppReady] = useState(false);
  const imagesRef = useRef<HTMLImageElement[]>([]);

  // ── Preload all 45 WebP frames ────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    let loaded = 0;
    const imgs: HTMLImageElement[] = [];

    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image();
      img.src = frameUrl(i);
      img.onload = () => {
        loaded++;
        if (loaded === FRAME_COUNT && !cancelled) setFramesReady(true);
      };
      imgs.push(img);
    }
    imagesRef.current = imgs;

    return () => {
      cancelled = true;
    };
  }, []);

  // ── Draw a specific frame on the 2D canvas ───────────────────
  const drawFrame = useCallback((frame: number) => {
    const cv = canvasRef.current;
    const img = imagesRef.current[frame];
    if (!cv || !img || !img.complete) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    if (cv.width !== img.naturalWidth) cv.width = img.naturalWidth;
    if (cv.height !== img.naturalHeight) cv.height = img.naturalHeight;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(img, 0, 0);
  }, []);

  // ── Refresh ScrollTrigger once frames are loaded ──────────────
  useEffect(() => {
    if (framesReady && isAppReady) {
      drawFrame(0);
      ScrollTrigger.refresh();
    }
  }, [framesReady, isAppReady, drawFrame]);

  // ── Master Hero ScrollTrigger (Pure 2D Background Explosion) ──
  useGSAP(
    () => {
      if (!isAppReady || !sectionRef.current) return;

      // ── 1. Hero Entrance Animation (smooth float & fade) ──
      gsap.fromTo(
        canvas2DRef.current,
        { opacity: 0, y: 50, scale: 1.8, rotate: 15 },
        {
          opacity: 1,
          y: 0,
          scale: 2.0,
          rotate: 15,
          duration: 1.5,
          ease: "power3.out",
        }
      );

      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1.5,
          ease: "power3.out",
          delay: 0.1,
        }
      );

      // ── 2. Master Hero ScrollTrigger (Pure 2D Background Explosion) ──
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=250%",
          pin: true,
          pinSpacing: true,
          scrub: 1.5,
          refreshPriority: 3,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;

            // Parallax / subtle fade on the giant title
            if (titleRef.current) {
              const titleP = Math.min(1, p / 0.6);
              titleRef.current.style.opacity = String(1 - titleP * 0.7);
              titleRef.current.style.transform = `translateY(${-45 * titleP}px)`;
            }

            // Scrub frames from 0 to 44 across scroll
            const scrubP = Math.min(1, p / 0.85);
            const frame = Math.min(
              FRAME_COUNT - 1,
              Math.round(scrubP * (FRAME_COUNT - 1))
            );
            drawFrame(frame);

            // Annotations reveal during maximum explosion (0.70 -> 1.0)
            const annotP = Math.max(0, Math.min(1, (p - 0.7) / 0.3));
            annotationsRef.current.forEach((el, i) => {
              if (!el) return;
              const stagger = i * 0.2;
              const local = Math.max(0, Math.min(1, (annotP - stagger) / 0.6));
              el.style.opacity = String(local);
              el.style.transform = `translateY(${14 * (1 - local)}px)`;
            });
          },
        },
      });

      // Draw initial frame 0 immediately
      drawFrame(0);

      return () => {
        tl.kill();
      };
    },
    { dependencies: [isAppReady, drawFrame], scope: sectionRef }
  );

  return (
    <main className="relative w-full" style={{ background: "#0a0a09" }}>
      {!isAppReady && (
        <Loader framesReady={framesReady} onReady={() => setIsAppReady(true)} />
      )}
      {/* ── Act 1 & 2: Pure 2D Background Hero Explosion ──────────── */}
      <section
        ref={sectionRef}
        aria-label="Hero"
        className="relative flex h-screen w-full items-center justify-center overflow-hidden"
        style={{ background: "#0a0a09" }}
      >
        {/* 2D Sequence Background Container: z-1, scale 2.0, rotate 15deg, tightened ellipse gradient mask */}
        <div
          ref={canvas2DRef}
          data-testid="sequence-2d"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          style={{
            zIndex: 1,
            transform: "scale(2.0) rotate(15deg)",
            filter: "contrast(1.15) saturate(1.1)",
            maskImage:
              "radial-gradient(ellipse at center, black 10%, transparent 60%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 10%, transparent 60%)",
          }}
        >
          <canvas
            ref={canvasRef}
            aria-label="Burger éclaté en arrière-plan"
            className="h-full w-full object-contain"
          />
        </div>

        {/* Giant H1 Title: z-10 (Over the 2D burger explosion) ──── */}
        <h1
          ref={titleRef}
          className="font-clash pointer-events-none select-none whitespace-nowrap font-semibold uppercase tracking-tighter"
          style={{
            fontSize: "clamp(3rem, 14vw, 18rem)",
            lineHeight: 0.85,
            color: "#f4f4f0",
            zIndex: 10,
          }}
        >
          TEXAS GRILLZ
        </h1>

        {/* Annotations (z-15, revealed on full explosion) ──────── */}
        {ANNOTATIONS.map((ann, i) => (
          <div
            key={ann.text}
            ref={(el) => {
              annotationsRef.current[i] = el;
            }}
            data-testid="annotation"
            className="font-plex-mono pointer-events-none absolute text-xs tracking-widest uppercase sm:text-sm"
            style={{
              left: ann.x,
              top: ann.y,
              color: "#f4f4f0",
              opacity: 0,
              zIndex: 15,
            }}
          >
            {ann.text}
          </div>
        ))}
      </section>

      {/* ── Act 3: Anti-Card Horizontal Menu (Coverflow 3D + Screen Blend) ── */}
      <MenuHorizontal isAppReady={isAppReady} />

      {/* ── Act 4: Climax Burger 3D (Clip-Path Reveal + Heavy Drop + Mouse Tilt) ── */}
      <ClimaxBurger3D isAppReady={isAppReady} />
    </main>
  );
}
