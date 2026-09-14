"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

interface StorytellingProps {
  isAppReady?: boolean;
}

export function Storytelling({ isAppReady = true }: StorytellingProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const turbulenceRef = useRef<SVGFETurbulenceElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!isAppReady || !sectionRef.current) return;

      // ── Thermal Air Heat Haze Simulation (Continuous SVG Turbulence Shimmer) ──
      if (turbulenceRef.current) {
        gsap.to(turbulenceRef.current, {
          attr: { baseFrequency: "0.018 0.08" },
          duration: 3.5,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      // ── Inverted Video Parallax ──
      if (videoRef.current) {
        gsap.fromTo(
          videoRef.current,
          { yPercent: -14, scale: 1.15 },
          {
            yPercent: 14,
            scale: 1.0,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 3.5,
              refreshPriority: 2,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // ── Brutal Content Reveal ──
      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { opacity: 0, y: 80 },
          {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: contentRef.current,
              start: "top 75%",
              end: "top 40%",
              scrub: 3.5,
              refreshPriority: 2,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // ── Stats Stagger Reveal ──
      if (statsRef.current) {
        gsap.fromTo(
          statsRef.current.children,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            stagger: 0.15,
            duration: 1.0,
            ease: "power3.out",
            scrollTrigger: {
              trigger: statsRef.current,
              start: "top 80%",
              end: "top 55%",
              scrub: 3.5,
              refreshPriority: 2,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    },
    { scope: sectionRef, dependencies: [isAppReady] }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Storytelling - L'art de la braise"
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-center px-6 py-32 sm:px-12 md:px-20 select-none"
      style={{ background: "#0a0a09" }}
    >
      {/* ── SVG Thermal Heat Haze Filter Definition ── */}
      <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id="heat-haze" x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              ref={turbulenceRef}
              type="fractalNoise"
              baseFrequency="0.012 0.045"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="14"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* ── Vidéo de braise incandescente avec filtre thermique ── */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <video
          ref={videoRef}
          data-testid="storytelling-video"
          src="/loop-braise.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover opacity-35 will-change-transform"
          style={{ filter: "url(#heat-haze)" }}
        />
        {/* Masque dégradé pour fusion absolue dans le noir */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a09] via-black/70 to-[#0a0a09]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0a0a09_85%)]" />
      </div>

      {/* ── Gigantesque typographie d'arrière-plan en texte creux (-webkit-text-stroke) ── */}
      <div
        aria-hidden="true"
        className="font-clash pointer-events-none absolute -top-8 left-4 right-4 z-[1] select-none overflow-hidden text-[13vw] font-black uppercase leading-none tracking-tighter text-transparent opacity-25 mix-blend-screen whitespace-nowrap [-webkit-text-stroke:1.5px_#ff4500]"
      >
        400°C // FLAMME VIVE
      </div>

      {/* ── Contenu Brut & Asymétrique ── */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto w-full max-w-6xl text-left"
      >
        <div className="flex items-center gap-3 font-plex-mono text-xs tracking-[0.25em] text-[#ff4500] uppercase mb-6">
          <span className="inline-block h-2 w-2 rounded-full bg-[#ff4500] animate-pulse shadow-[0_0_8px_#ff4500]" />
          <span>Acte 2.5 — La Règle d&apos;Abidjan</span>
        </div>

        {/* Typographie Massive Asymétrique avec texte creux */}
        <h2 className="font-clash text-4xl sm:text-6xl md:text-7xl lg:text-[7vw] font-black uppercase tracking-tight text-[#f4f4f0] leading-[0.88] mb-12">
          LE CHARBON PARLE.<br />
          <span className="text-transparent [-webkit-text-stroke:1.5px_#ff4500]">
            LA VIANDE ÉCOUTE.
          </span><br />
          <span className="text-white/80">400 DEGRÉS. ZÉRO TRICHE.</span>
        </h2>

        {/* Grille Asymétrique & Copywriting Percutant */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-neutral-300 font-sans text-base sm:text-lg leading-relaxed">
          <div className="md:col-span-7 space-y-6">
            <p className="border-l-2 border-[#ff4500] pl-5 text-white text-lg sm:text-2xl font-medium leading-snug">
              À Babi, la braise ne pardonne rien.<br />
              Pas d&apos;artifice. Pas de viande tiède.
            </p>
            <p className="font-satoshi text-neutral-300 text-base sm:text-lg">
              24 heures de marinade brute dans nos épices sombres et ail sauvage écrasé. 
              Puis la grille ardente. 
              Le choc thermique scelle les sucs en une seconde. 
              La croûte craque. Le cœur reste fondant. 
              Le parfum du bois dur d&apos;ébène fait le reste.
            </p>
          </div>

          <div className="md:col-span-5 flex flex-col justify-between border-t md:border-t-0 md:border-l border-white/15 pt-6 md:pt-0 md:pl-8">
            <blockquote className="font-clash text-xl sm:text-2xl text-[#f4f4f0] font-bold uppercase tracking-normal leading-snug">
              « Le fer marque. La fumée pénètre. La braise dicte sa loi. »
            </blockquote>
            <div className="mt-8 font-plex-mono text-xs uppercase tracking-widest text-[#ff4500]">
              — Serment Texas GrillZ Abidjan
            </div>
          </div>
        </div>

        {/* ── Métriques Brutes / Stats Impactantes ── */}
        <div
          ref={statsRef}
          data-testid="storytelling-stats"
          className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 pt-12 border-t border-white/10"
        >
          <div className="space-y-1">
            <div className="font-clash text-4xl sm:text-6xl font-black text-[#ff4500]">400°C</div>
            <div className="font-plex-mono text-xs text-neutral-400 uppercase tracking-wider">Braise au charbon</div>
          </div>
          <div className="space-y-1">
            <div className="font-clash text-4xl sm:text-6xl font-black text-transparent [-webkit-text-stroke:1px_#fff]">24H</div>
            <div className="font-plex-mono text-xs text-neutral-400 uppercase tracking-wider">Marinade à froid</div>
          </div>
          <div className="space-y-1">
            <div className="font-clash text-4xl sm:text-6xl font-black text-[#ff4500]">5</div>
            <div className="font-plex-mono text-xs text-neutral-400 uppercase tracking-wider">Foyers Abidjan</div>
          </div>
          <div className="space-y-1">
            <div className="font-clash text-4xl sm:text-6xl font-black text-transparent [-webkit-text-stroke:1px_#fff]">100%</div>
            <div className="font-plex-mono text-xs text-neutral-400 uppercase tracking-wider">Découpe du jour</div>
          </div>
        </div>
      </div>
    </section>
  );
}
