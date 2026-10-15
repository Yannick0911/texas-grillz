"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger);

interface ChefMaxwellProps {
  isAppReady?: boolean;
}

export function ChefMaxwell({ isAppReady = true }: ChefMaxwellProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const topSliceRef = useRef<HTMLDivElement>(null);
  const bottomSliceRef = useRef<HTMLDivElement>(null);
  const topImageRef = useRef<HTMLDivElement>(null);
  const bottomImageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const sparksRef = useRef<SVGSVGElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!isAppReady || !sectionRef.current || !topSliceRef.current || !bottomSliceRef.current) return;

      // Sans mouvement : état final posé d'emblée (photo ouverte, texte lisible).
      if (reducedMotion) {
        gsap.set(topSliceRef.current, { yPercent: -42 });
        gsap.set(bottomSliceRef.current, { yPercent: 42 });
        return;
      }

      // ── Scroll-triggered Slicing with Depth Parallax & Blade Flash ──
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          end: "bottom 35%",
          scrub: 3.5,
          refreshPriority: 0,
          invalidateOnRefresh: true,
        },
      });

      // Top half slides UP
      tl.to(
        topSliceRef.current,
        {
          yPercent: -42,
          force3D: true,
          ease: "power2.inOut",
        },
        0
      );

      // Bottom half slides DOWN
      tl.to(
        bottomSliceRef.current,
        {
          yPercent: 42,
          force3D: true,
          ease: "power2.inOut",
        },
        0
      );

      // Image zoom parallax (scale: 1 -> 1.15)
      if (topImageRef.current && bottomImageRef.current) {
        tl.fromTo(
          [topImageRef.current, bottomImageRef.current],
          { scale: 1.0 },
          { scale: 1.15, force3D: true, ease: "power2.inOut" },
          0
        );
      }

      // Incandescent Blade Flash & Sparks burst at the precise moment of incision
      if (flashRef.current) {
        tl.fromTo(
          flashRef.current,
          { scaleX: 0.1, scaleY: 0.2, opacity: 0 },
          { scaleX: 1.6, scaleY: 3.0, opacity: 1, force3D: true, ease: "power4.inOut", duration: 0.12 },
          0
        ).to(
          flashRef.current,
          { scaleX: 2.2, scaleY: 0.1, opacity: 0, force3D: true, ease: "power2.out", duration: 0.28 },
          0.12
        );
      }

      if (sparksRef.current) {
        tl.fromTo(
          sparksRef.current,
          { scale: 0.3, opacity: 0 },
          { scale: 1.5, opacity: 1, force3D: true, ease: "power3.out", duration: 0.15 },
          0
        ).to(
          sparksRef.current,
          { scale: 2.5, opacity: 0, force3D: true, ease: "power2.in", duration: 0.25 },
          0.15
        );
      }

      // Inverse parallax on revealed central text (moves upward against scroll)
      if (textRef.current) {
        tl.fromTo(
          textRef.current,
          { y: 50, scale: 0.88, opacity: 0.3 },
          { y: -30, scale: 1.06, opacity: 1, force3D: true, ease: "power1.out" },
          0
        );
      }
    },
    { scope: sectionRef, dependencies: [isAppReady, reducedMotion] }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Chef Maxwell - La Loi de la Braise"
      className="relative min-h-[160vh] w-full overflow-hidden flex flex-col items-center justify-center px-4 sm:px-8 md:px-16 py-32 bg-background select-none"
    >
      {/* ── Background Ambience ── */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(255,69,0,0.1)_0%,transparent_75%)]" />

      {/* ── Gigantic background text watermark ── */}
      <div
        aria-hidden="true"
        className="font-clash pointer-events-none absolute top-12 left-0 right-0 z-0 select-none overflow-hidden text-center text-[12vw] font-black uppercase leading-none tracking-tighter text-transparent opacity-20 whitespace-nowrap [-webkit-text-stroke:1.5px_#ff4500] will-change-transform"
      >
        MAXWELL · TRANCHANT PUR
      </div>

      {/* ── Pinned/Scrubbed Slicing Container ── */}
      <div
        ref={containerRef}
        className="relative z-10 w-full max-w-6xl h-[65vh] sm:h-[75vh] md:h-[82vh] flex items-center justify-center overflow-hidden rounded-2xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.85)] bg-black"
      >
        {/* ── Interstice: Revealed Gigantic Typography with Inverse Parallax ── */}
        <div
          ref={textRef}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center select-none pointer-events-none max-w-4xl mx-auto will-change-transform"
        >
          <span className="font-plex-mono text-xs sm:text-sm tracking-[0.3em] uppercase text-accent-braise mb-3">
            Le maître grilladin
          </span>

          <h2 className="font-clash text-4xl sm:text-6xl md:text-7xl lg:text-[6vw] font-black uppercase tracking-tight text-foreground leading-[0.9]">
            CHEF MAXWELL<br />
            <span className="text-transparent [-webkit-text-stroke:1.5px_#ff4500]">
              LA LOI DE LA BRAISE
            </span>
          </h2>

          <p className="mt-5 max-w-xl font-plex-mono text-xs sm:text-sm uppercase tracking-widest text-neutral-200">
            « L&apos;acier sépare la fibre. La flamme verrouille le jus. Zéro compromis. »
          </p>

          <p className="mt-3 max-w-md font-satoshi text-xs sm:text-sm text-ink-muted normal-case">
            Découpe brute au couteau de forge. Bois dur d&apos;ébène. 
            À Abidjan, on ne discute pas avec la chaleur : on la dompte.
          </p>

          <div className="mt-6 flex flex-wrap justify-center items-center gap-3 text-xs font-plex-mono tracking-widest uppercase text-ink-muted">
            <span className="text-accent-braise">Fumage Bois Dur</span>
            <span>•</span>
            <span className="text-white">Coupe Épaisse</span>
            <span>•</span>
            <span className="text-accent-braise">Sel de Braise</span>
          </div>
        </div>

        {/* ── Top Half Slice with Zoom Parallax ── */}
        <div
          ref={topSliceRef}
          data-testid="chef-slice-top"
          className="absolute inset-0 z-20 overflow-hidden will-change-transform"
          style={{ clipPath: "polygon(0% 0%, 100% 0%, 100% 50%, 0% 50%)" }}
        >
          <div ref={topImageRef} className="absolute inset-0 h-full w-full will-change-transform">
            <Image
              src="/images/chef-maxwell.jpg"
              alt="Chef Maxwell à la découpe"
              fill
              sizes="(max-width: 1280px) 100vw, 1200px"
              priority
              className="object-cover brightness-95"
            />
          </div>
          {/* Laser incandescent blade cut edge */}
          <div className="absolute top-[50%] left-0 right-0 h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-accent-braise to-transparent shadow-[0_0_16px_#ff4500]" />
        </div>

        {/* ── Bottom Half Slice with Zoom Parallax ── */}
        <div
          ref={bottomSliceRef}
          data-testid="chef-slice-bottom"
          className="absolute inset-0 z-20 overflow-hidden will-change-transform"
          style={{ clipPath: "polygon(0% 50%, 100% 50%, 100% 100%, 0% 100%)" }}
        >
          <div ref={bottomImageRef} className="absolute inset-0 h-full w-full will-change-transform">
            <Image
              src="/images/chef-maxwell.jpg"
              alt="Chef Maxwell à la découpe"
              fill
              sizes="(max-width: 1280px) 100vw, 1200px"
              priority
              className="object-cover brightness-95"
            />
          </div>
          {/* Laser incandescent blade cut edge */}
          <div className="absolute top-[50%] left-0 right-0 h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-accent-braise to-transparent shadow-[0_0_16px_#ff4500]" />
        </div>

        {/* ── Blade Incision Thermal Flash & Sparks Layer (z-30) ── */}
        <div
          ref={flashRef}
          data-testid="chef-blade-flash"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-0 right-0 z-30 -translate-y-1/2 flex items-center justify-center opacity-0 will-change-[transform,opacity]"
        >
          {/* Intense horizontal blade light beam */}
          <div className="h-2 sm:h-3 w-full bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_35px_#ff4500,0_0_70px_#ffffff]" />
        </div>

        <svg
          ref={sparksRef}
          data-testid="chef-blade-sparks"
          aria-hidden="true"
          viewBox="-150 -60 300 120"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 h-28 w-80 sm:h-36 sm:w-96 overflow-visible opacity-0 will-change-[transform,opacity]"
        >
          <line x1="-80" y1="0" x2="-140" y2="-25" stroke="#ff8c00" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="-50" y1="0" x2="-95" y2="35" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          <line x1="-20" y1="0" x2="-45" y2="-45" stroke="#ff4500" strokeWidth="3" strokeLinecap="round" />
          <line x1="0" y1="0" x2="0" y2="-55" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          <line x1="20" y1="0" x2="45" y2="45" stroke="#ff4500" strokeWidth="3" strokeLinecap="round" />
          <line x1="50" y1="0" x2="95" y2="-35" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
          <line x1="80" y1="0" x2="140" y2="25" stroke="#ff8c00" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="14" fill="#ffffff" filter="drop-shadow(0 0 12px #ff4500)" />
        </svg>
      </div>
    </section>
  );
}
