"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Storytelling } from "@/components/sections/Storytelling";
import { MenuHorizontal } from "@/components/sections/MenuHorizontal";
import { ClimaxBurger3D } from "@/components/sections/ClimaxBurger3D";
import { ChefMaxwell } from "@/components/sections/ChefMaxwell";
import { Locations } from "@/components/sections/Locations";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { EmbersBackground } from "@/components/ui/EmbersBackground";
import { useRichMotion } from "@/lib/capabilities";
import { useReducedMotion } from "@/lib/motion";
import { COURBE, DUREE, INERTIE } from "@/lib/motion-tokens";

gsap.registerPlugin(ScrollTrigger);

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const FRAME_COUNT = 45;
const frameUrl = (i: number) =>
  `/sequence-burger-alpha/burger_${String(i).padStart(3, "0")}.webp`;

// Key ingredient annotations pointing to burger layers during explosion
const INGREDIENT_ANNOTATIONS = [
  {
    id: "pain",
    code: "01 · Pain",
    text: "BRIOCHE TOASTÉE AU BEURRE DE BRAISE",
    x: "6%",
    y: "16%",
    // Polyline points in 1000x1000 viewBox: Text anchor -> Elbow -> Target layer
    points: "160,160 360,160 480,210",
    targetX: 480,
    targetY: 210,
    // Vertical explosion direction: Top bun flies UP
    directionY: -55,
  },
  {
    id: "cheddar",
    code: "02 · Cheddar",
    text: "CHEDDAR DU TEXAS AFFINÉ 12 MOIS",
    x: "64%",
    y: "28%",
    points: "760,280 620,280 540,360",
    targetX: 540,
    targetY: 360,
    // Mid layer moves slightly UP
    directionY: -20,
  },
  {
    id: "steak",
    code: "03 · Steak",
    text: "DOUBLE STEAK BLACK ANGUS 180G",
    x: "6%",
    y: "54%",
    points: "160,540 330,540 440,510",
    targetX: 440,
    targetY: 510,
    // Main patty shifts slightly DOWN
    directionY: 20,
  },
  {
    id: "bacon",
    code: "04 · Bacon",
    text: "BACON CROUSTILLANT BOIS DE HÊTRE",
    x: "8%",
    y: "76%",
    points: "180,760 350,760 480,720",
    targetX: 480,
    targetY: 720,
    // Bottom bun/bacon flies DOWN
    directionY: 55,
  },
];

// ---------------------------------------------------------------------------
// Home — Hero (Pure 2D massive background explosion) + Act 2.5 + Act 3 + Act 4
// ---------------------------------------------------------------------------
export default function Home() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const canvas2DRef = useRef<HTMLDivElement>(null);
  const annotationsRef = useRef<(HTMLDivElement | null)[]>([]);
  const svgLinesRef = useRef<(SVGGElement | null)[]>([]);

  const [framesReady, setFramesReady] = useState(false);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const richMotion = useRichMotion();
  const reducedMotion = useReducedMotion();

  // ── 45 frames : bureau uniquement (≈ 4 Mo). Mobile et reduced-motion gardent le poster. ──
  useEffect(() => {
    if (!richMotion) return;
    let cancelled = false;
    let loaded = 0;
    const imgs: HTMLImageElement[] = [];

    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new window.Image();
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
  }, [richMotion]);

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
    if (framesReady) {
      drawFrame(0);
      ScrollTrigger.refresh();
    }
  }, [framesReady, drawFrame]);

  // ── Master Hero ScrollTrigger (Pure 2D Background Explosion + SVG Tracking) ──
  useGSAP(
    () => {
      if (!sectionRef.current || reducedMotion) return;

      // ── 1. Entrée en transform seul : le hero est visible dès le premier rendu (LCP) ──
      gsap.fromTo(
        canvas2DRef.current,
        { y: 50, scale: 1.8, rotate: 15 },
        {
          y: 0,
          scale: 2.0,
          rotate: 15,
          duration: DUREE.long,
          force3D: true,
          ease: COURBE.entree,
        }
      );

      gsap.fromTo(
        titleRef.current,
        { y: 50 },
        {
          y: 0,
          duration: DUREE.long,
          force3D: true,
          ease: COURBE.entree,
          delay: 0.1,
        }
      );

      // ── 2. Épinglage + séquence : bureau uniquement ──
      if (!richMotion) return;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=200%",
          pin: true,
          pinSpacing: true,
          scrub: INERTIE.lourde,
          refreshPriority: 3,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;

            // Parallax / subtle fade on the giant title
            if (titleRef.current) {
              const titleP = Math.min(1, p / 0.6);
              titleRef.current.style.opacity = String(1 - titleP * 0.7);
              titleRef.current.style.transform = `translate3d(0, ${-45 * titleP}px, 0)`;
            }

            // Scrub frames from 0 to 44 across scroll
            const scrubP = Math.min(1, p / 0.85);
            const frame = Math.min(
              FRAME_COUNT - 1,
              Math.round(scrubP * (FRAME_COUNT - 1))
            );
            drawFrame(frame);

            // Dynamic SVG annotations tracking burger layers (0.65 -> 1.0)
            const annotP = Math.max(0, Math.min(1, (p - 0.65) / 0.35));
            INGREDIENT_ANNOTATIONS.forEach((ann, i) => {
              const textEl = annotationsRef.current[i];
              const svgGroupEl = svgLinesRef.current[i];

              const stagger = i * 0.12;
              const localProgress = Math.max(0, Math.min(1, (annotP - stagger) / 0.7));

              // Physical vertical separation accompanying layer flight
              const currentShiftY = ann.directionY * localProgress;

              if (textEl) {
                textEl.style.opacity = String(localProgress);
                textEl.style.transform = `translate3d(0, ${currentShiftY}px, 0)`;
              }

              if (svgGroupEl) {
                svgGroupEl.style.opacity = String(localProgress);
                svgGroupEl.style.transform = `translate3d(0, ${currentShiftY}px, 0)`;
              }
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
    { dependencies: [richMotion, reducedMotion, drawFrame], scope: sectionRef }
  );

  return (
    <main className="relative w-full" style={{ background: "var(--color-background)" }}>
      {/* ── Ambient Embers Particle Layer (Fixed z-0) ── */}
      <EmbersBackground />

      {/* ── Act 1 & 2: Pure 2D Background Hero Explosion ──────────── */}
      <section
        ref={sectionRef}
        aria-label="Hero"
        className="relative flex h-screen w-full items-center justify-center overflow-hidden"
        style={{ background: "var(--color-background)" }}
      >
        {/* 2D Sequence Background Container: z-1, scale 2.0, rotate 15deg, tightened ellipse gradient mask */}
        <div
          ref={canvas2DRef}
          data-testid="sequence-2d"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden will-change-transform"
          style={{
            zIndex: 1,
            transform: "scale(2.0) rotate(15deg)",
            filter: "contrast(1.15) saturate(1.1)",
            maskImage:
              "radial-gradient(ellipse 55% 55% at 50% 50%, black 15%, transparent 65%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 55% 55% at 50% 50%, black 15%, transparent 65%)",
          }}
        >
          <Image
            src={frameUrl(1)}
            alt=""
            fill
            priority
            sizes="100vw"
            className={`object-contain ${framesReady ? "opacity-0" : ""}`}
          />
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`relative h-full w-full object-contain ${framesReady ? "" : "opacity-0"}`}
          />
        </div>

        {/* Giant H1 Title + Official Slogan: z-10 (Over the 2D burger explosion) ──── */}
        <div
          ref={titleRef}
          className="pointer-events-none select-none z-10 flex flex-col items-center text-center will-change-[transform,opacity]"
        >
          <span className="font-plex-mono text-micro sm:text-xs md:text-sm tracking-[0.3em] uppercase text-accent-braise mb-2 sm:mb-4">
            Quand la viande rencontre le vrai goût !
          </span>
          <h1
            className="font-clash pointer-events-none select-none whitespace-nowrap font-semibold uppercase tracking-tighter"
            style={{
              fontSize: "clamp(3rem, 14vw, 18rem)",
              lineHeight: 0.85,
              color: "var(--color-foreground)",
            }}
          >
            TEXAS GRILLZ
          </h1>
          <p className="mt-4 max-w-xs sm:max-w-none font-satoshi text-sm sm:text-base text-ink-muted">
            Grillades et burgers au feu de bois · 5 succursales à Abidjan
          </p>
          <a
            href="#menu"
            className="pointer-events-auto mt-8 sm:mt-10 inline-flex min-h-12 items-center gap-3 rounded-full bg-accent-braise px-8 font-plex-mono text-sm font-bold uppercase tracking-[0.2em] text-background shadow-[0_0_30px_rgba(255,69,0,0.35)] transition-transform duration-300 hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
          >
            Commander
            <span aria-hidden="true">→</span>
          </a>
        </div>

        {/* ── Annotations : bureau uniquement (elles suivent la séquence) ── */}
        {richMotion && (
        <svg
          data-testid="hero-svg-annotations"
          viewBox="0 0 1000 1000"
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ zIndex: 15 }}
          preserveAspectRatio="none"
        >
          {INGREDIENT_ANNOTATIONS.map((ann, i) => (
            <g
              key={`svg-${ann.id}`}
              ref={(el) => {
                svgLinesRef.current[i] = el;
              }}
              className="transition-opacity duration-150 will-change-[transform,opacity]"
              style={{ opacity: 0 }}
            >
              {/* Leader Polyline */}
              <polyline
                points={ann.points}
                fill="none"
                stroke="#ff4500"
                strokeWidth="1.5"
                strokeOpacity="0.8"
                strokeDasharray="4 2"
              />
              {/* Target Indicator Dot */}
              <circle
                cx={ann.targetX}
                cy={ann.targetY}
                r="4"
                fill="#ff4500"
                stroke="#fff"
                strokeWidth="1"
              />
            </g>
          ))}
        </svg>
        )}

        {/* ── Annotations Text Badges (z-20) ─────────────────── */}
        {richMotion && INGREDIENT_ANNOTATIONS.map((ann, i) => (
          <div
            key={ann.id}
            ref={(el) => {
              annotationsRef.current[i] = el;
            }}
            data-testid="annotation"
            className="font-plex-mono pointer-events-none absolute text-micro sm:text-xs tracking-widest uppercase will-change-[transform,opacity]"
            style={{
              left: ann.x,
              top: ann.y,
              color: "var(--color-foreground)",
              opacity: 0,
              zIndex: 20,
            }}
          >
            <div className="flex flex-col gap-0.5 rounded border border-white/15 bg-black/70 px-2.5 py-1.5 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
              <span className="text-micro text-accent-braise font-bold tracking-widest">
                {ann.code}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white/90">{ann.text}</span>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* ── Act 2.5: Storytelling (Feu de Bois & Marinades 24h) ───── */}
      <Storytelling />

      {/* ── Act 3: Anti-Card Horizontal Menu (Coverflow 3D + Screen Blend) ── */}
      <MenuHorizontal />

      {/* ── Act 4: Climax Burger 3D (Clip-Path Reveal + Heavy Drop + Mouse Tilt) ── */}
      <ClimaxBurger3D />

      {/* ── Act 5: Chef Maxwell (Scroll-triggered Slicing) ────────── */}
      <ChefMaxwell />

      {/* ── Act 6: Succursales (Lueur de Braise & Hover Géant) ─────── */}
      <Locations />

      {/* ── Contextual Minimalist Custom Cursor ───────────────────── */}
      <CustomCursor />
    </main>
  );
}
