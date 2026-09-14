"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

interface ChefMaxwellProps {
  isAppReady?: boolean;
}

export function ChefMaxwell({ isAppReady = true }: ChefMaxwellProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const topSliceRef = useRef<HTMLDivElement>(null);
  const bottomSliceRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!isAppReady || !sectionRef.current || !topSliceRef.current || !bottomSliceRef.current) return;

      // ── Scroll-triggered Slicing (Separation of Top & Bottom Halves) ──
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 65%",
          end: "bottom 35%",
          scrub: 2,
          refreshPriority: 0,
          invalidateOnRefresh: true,
        },
      });

      // Top half slides UP
      tl.to(
        topSliceRef.current,
        {
          yPercent: -36,
          ease: "power2.inOut",
        },
        0
      );

      // Bottom half slides DOWN
      tl.to(
        bottomSliceRef.current,
        {
          yPercent: 36,
          ease: "power2.inOut",
        },
        0
      );

      // Text scales and intensifies inside the incision gap
      if (textRef.current) {
        tl.fromTo(
          textRef.current,
          { scale: 0.88, opacity: 0.5 },
          { scale: 1.04, opacity: 1, ease: "power2.out" },
          0
        );
      }
    },
    { scope: sectionRef, dependencies: [isAppReady] }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Chef Maxwell - La Loi de la Braise"
      className="relative min-h-[160vh] w-full overflow-hidden flex flex-col items-center justify-center px-4 sm:px-8 md:px-16 py-32 bg-[#0a0a09] select-none"
    >
      {/* ── Background Ambience ── */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(255,69,0,0.08)_0%,transparent_75%)]" />

      {/* ── Pinned/Scrubbed Slicing Container ── */}
      <div
        ref={containerRef}
        className="relative w-full max-w-6xl h-[65vh] sm:h-[75vh] md:h-[82vh] flex items-center justify-center overflow-hidden rounded-2xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] bg-black"
      >
        {/* ── Interstice: Revealed Gigantic Typography ── */}
        <div
          ref={textRef}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center select-none pointer-events-none"
        >
          <span className="font-plex-mono text-xs sm:text-sm tracking-[0.3em] uppercase text-[#ff4500] mb-4 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#ff4500] animate-pulse shadow-[0_0_10px_#ff4500]" />
            Acte 5 — Le Maître Grilladin
          </span>

          <h2 className="font-clash text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tight text-[#f4f4f0] leading-[0.92]">
            CHEF MAXWELL<br />
            <span className="text-[#ff4500]">LA LOI DE LA BRAISE</span>
          </h2>

          <p className="mt-6 max-w-xl font-plex-mono text-xs sm:text-sm uppercase tracking-widest text-neutral-300">
            « Le couteau sépare la fibre, la flamme scelle le jus. »
          </p>

          <div className="mt-8 flex flex-wrap justify-center items-center gap-4 text-xs font-plex-mono tracking-widest uppercase text-neutral-400">
            <span>Fumage Chêne & Bois de Braise</span>
            <span>•</span>
            <span>Coupe Épaisse au Tranchant Pur</span>
            <span>•</span>
            <span>Sel d&apos;Épices Grillées</span>
          </div>
        </div>

        {/* ── Top Half Slice ── */}
        <div
          ref={topSliceRef}
          data-testid="chef-slice-top"
          className="absolute inset-0 z-20 overflow-hidden will-change-transform"
          style={{ clipPath: "polygon(0% 0%, 100% 0%, 100% 50%, 0% 50%)" }}
        >
          <Image
            src="/images/chef-maxwell.jpg"
            alt="Chef Maxwell à la découpe"
            fill
            sizes="(max-width: 1280px) 100vw, 1200px"
            priority
            className="object-cover brightness-95"
          />
          {/* Laser incandescent blade cut edge */}
          <div className="absolute top-[50%] left-0 right-0 h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#ff4500] to-transparent shadow-[0_0_14px_#ff4500]" />
        </div>

        {/* ── Bottom Half Slice ── */}
        <div
          ref={bottomSliceRef}
          data-testid="chef-slice-bottom"
          className="absolute inset-0 z-20 overflow-hidden will-change-transform"
          style={{ clipPath: "polygon(0% 50%, 100% 50%, 100% 100%, 0% 100%)" }}
        >
          <Image
            src="/images/chef-maxwell.jpg"
            alt="Chef Maxwell à la découpe"
            fill
            sizes="(max-width: 1280px) 100vw, 1200px"
            priority
            className="object-cover brightness-95"
          />
          {/* Laser incandescent blade cut edge */}
          <div className="absolute top-[50%] left-0 right-0 h-[2px] -translate-y-1/2 bg-gradient-to-r from-transparent via-[#ff4500] to-transparent shadow-[0_0_14px_#ff4500]" />
        </div>
      </div>
    </section>
  );
}
