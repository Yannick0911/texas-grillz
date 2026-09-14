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
  const contentRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!isAppReady || !sectionRef.current) return;

      // Parallax inversé lent sur la vidéo d'arrière-plan
      if (videoRef.current) {
        gsap.fromTo(
          videoRef.current,
          { yPercent: -10, scale: 1.1 },
          {
            yPercent: 10,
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

      // Révélation du texte et des métriques lors du scroll
      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { opacity: 0, y: 60 },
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

      if (statsRef.current) {
        gsap.fromTo(
          statsRef.current.children,
          { opacity: 0, y: 30 },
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
      {/* ── Vidéo de braise incandescente en parallax inversé ── */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <video
          ref={videoRef}
          data-testid="storytelling-video"
          src="/loop-braise.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover opacity-35"
        />
        {/* Masque dégradé pour intégration invisible dans le noir absolu */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a09] via-black/65 to-[#0a0a09]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0a0a09_80%)]" />
      </div>

      {/* ── Contenu rédactionnel CO-STAR ── */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto max-w-5xl text-left"
      >
        <div className="flex items-center gap-3 font-plex-mono text-xs tracking-widest text-[#ff5722] uppercase mb-6">
          <span className="inline-block h-2 w-2 rounded-full bg-[#ff5722] animate-pulse" />
          <span>Acte 2.5 — L&apos;Alchimie du Feu</span>
        </div>

        <h2 className="font-clash text-4xl sm:text-6xl md:text-7xl font-bold uppercase tracking-tight text-[#f4f4f0] leading-[0.95] mb-8">
          LA VÉRITABLE BRAISE.<br />
          <span className="text-[#ff5722]">INFUSÉE 24 HEURES.</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-neutral-300 font-sans text-base sm:text-lg leading-relaxed">
          <div className="md:col-span-7">
            <p className="mb-4">
              Né au cœur d&apos;Abidjan en 2017, <strong>Texas GrillZ</strong> est le manifeste 
              d&apos;un barbecue authentique et sans compromis. Nous réconcilions la 
              générosité légendaire du grill texan avec la ferveur aromatique des 
              braises ivoiriennes.
            </p>
            <p className="text-neutral-400">
              Chaque pièce de viande repose pendant <strong>24 heures</strong> dans nos marinades 
              secrètes aux herbes fraîches et épices fumées, avant d&apos;être saisie à vif 
              sur un lit de charbon incandescent à plus de 400°C. Une alchimie précise 
              où le feu scelle les sucs et sublime le croquant.
            </p>
          </div>

          <div className="md:col-span-5 flex flex-col justify-between border-l border-white/10 pl-6 sm:pl-8">
            <blockquote className="font-clash text-xl sm:text-2xl text-white font-medium italic mb-6">
              « Le feu ne pardonne pas. Il exige la patience, le respect du bois et l&apos;amour du geste parfait. »
            </blockquote>
            <div className="font-plex-mono text-xs uppercase tracking-widest text-neutral-400">
              — L&apos;Équipe des Maîtres Grilladins Texas GrillZ
            </div>
          </div>
        </div>

        {/* ── Métriques clés / Stats impactantes ── */}
        <div
          ref={statsRef}
          data-testid="storytelling-stats"
          className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 pt-12 border-t border-white/10"
        >
          <div className="space-y-1">
            <div className="font-clash text-4xl sm:text-5xl font-bold text-[#ff5722]">24H</div>
            <div className="font-plex-mono text-xs text-neutral-400 uppercase tracking-wider">Marinade lente</div>
          </div>
          <div className="space-y-1">
            <div className="font-clash text-4xl sm:text-5xl font-bold text-white">400°C</div>
            <div className="font-plex-mono text-xs text-neutral-400 uppercase tracking-wider">Braise vive</div>
          </div>
          <div className="space-y-1">
            <div className="font-clash text-4xl sm:text-5xl font-bold text-[#ff5722]">5</div>
            <div className="font-plex-mono text-xs text-neutral-400 uppercase tracking-wider">Succursales Abidjan</div>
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
