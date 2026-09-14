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
          { yPercent: -12, scale: 1.15 },
          {
            yPercent: 12,
            scale: 1.0,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 2.5,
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
          { opacity: 0, y: 70 },
          {
            opacity: 1,
            y: 0,
            duration: 1.2,
            ease: "power3.out",
            scrollTrigger: {
              trigger: contentRef.current,
              start: "top 75%",
              end: "top 40%",
              scrub: 2.5,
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
          { opacity: 0, y: 35 },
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
              scrub: 2.5,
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
          className="h-full w-full object-cover opacity-40 will-change-transform"
          style={{ filter: "url(#heat-haze)" }}
        />
        {/* Masque dégradé pour fusion absolue dans le noir */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a09] via-black/60 to-[#0a0a09]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0a0a09_85%)]" />
      </div>

      {/* ── Contenu Brut & Asymétrique ── */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto w-full max-w-6xl text-left"
      >
        <div className="flex items-center gap-3 font-plex-mono text-xs tracking-[0.25em] text-[#ff4500] uppercase mb-6">
          <span className="inline-block h-2 w-2 rounded-full bg-[#ff4500] animate-pulse shadow-[0_0_8px_#ff4500]" />
          <span>Acte 2.5 — Le Feu Pur & La Craquelure</span>
        </div>

        {/* Typographie Massive & Lignes Cassées */}
        <h2 className="font-clash text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase tracking-tight text-[#f4f4f0] leading-[0.92] mb-10">
          LA VIANDE<br />
          <span className="text-[#ff4500]">MARQUÉE</span> AU FER<br />
          <span className="text-neutral-400">ROUGE.</span>
        </h2>

        {/* Grille Asymétrique Sensorielle */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-neutral-300 font-sans text-base sm:text-lg leading-relaxed">
          <div className="md:col-span-7 space-y-6">
            <p className="border-l-2 border-[#ff4500] pl-5 text-white text-lg sm:text-xl font-normal leading-snug">
              Ici, zéro compromis. Pas de discours aseptisé.<br />
              Juste <strong>400°C de charbon incandescent</strong> et l&apos;impact direct de la flamme vive sur la viande.
            </p>
            <p className="text-neutral-400">
              Chaque pièce repose <strong>24 heures</strong> dans nos marinades secrètes, 
              saturée d&apos;épices sombres et d&apos;herbes fraîches. 
              Quand elle frappe la grille, la croûte caramélise instantanément. 
              Les sucs restent piégés à l&apos;intérieur, la fumée de bois d&apos;ébène scelle l&apos;arôme. 
              Un barbecue brutal, authentique, né à Abidjan.
            </p>
          </div>

          <div className="md:col-span-5 flex flex-col justify-between border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8">
            <blockquote className="font-clash text-xl sm:text-2xl text-[#f4f4f0] font-bold uppercase tracking-tight leading-snug">
              « Le bois brûle. L&apos;acier tranche. La braise ne ment jamais. »
            </blockquote>
            <div className="mt-8 font-plex-mono text-xs uppercase tracking-widest text-[#ff4500]">
              — Règle d&apos;Or du Grill Texas GrillZ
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
            <div className="font-clash text-4xl sm:text-5xl font-bold text-[#ff4500]">400°C</div>
            <div className="font-plex-mono text-xs text-neutral-400 uppercase tracking-wider">Braise vive</div>
          </div>
          <div className="space-y-1">
            <div className="font-clash text-4xl sm:text-5xl font-bold text-white">24H</div>
            <div className="font-plex-mono text-xs text-neutral-400 uppercase tracking-wider">Marinade lente</div>
          </div>
          <div className="space-y-1">
            <div className="font-clash text-4xl sm:text-5xl font-bold text-[#ff4500]">5</div>
            <div className="font-plex-mono text-xs text-neutral-400 uppercase tracking-wider">Foyers Abidjan</div>
          </div>
          <div className="space-y-1">
            <div className="font-clash text-4xl sm:text-5xl font-bold text-white">100%</div>
            <div className="font-plex-mono text-xs text-neutral-400 uppercase tracking-wider">Bœuf & volaille fraîche</div>
          </div>
        </div>
      </div>
    </section>
  );
}
