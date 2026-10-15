"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Image from "next/image";
import { useRichMotion } from "@/lib/capabilities";
import { useReducedMotion } from "@/lib/motion";
import { COURBE, DUREE, INERTIE } from "@/lib/motion-tokens";

gsap.registerPlugin(ScrollTrigger);

interface StorytellingProps {
  isAppReady?: boolean;
}

export function Storytelling({ isAppReady = true }: StorytellingProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const richMotion = useRichMotion();

  useGSAP(
    () => {
      if (!isAppReady || reducedMotion || !sectionRef.current) return;

      // ── Inverted Video Parallax ──
      if (videoRef.current) {
        gsap.fromTo(
          videoRef.current,
          { yPercent: -14, scale: 1.15 },
          {
            yPercent: 14,
            scale: 1.0,
            force3D: true,
            ease: COURBE.lineaire,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: INERTIE.lourde,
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
            duration: DUREE.long,
            force3D: true,
            ease: COURBE.entree,
            scrollTrigger: {
              trigger: contentRef.current,
              start: "top 85%",
              end: "top 45%",
              scrub: INERTIE.lourde,
              refreshPriority: 2,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    },
    { scope: sectionRef, dependencies: [isAppReady, reducedMotion, richMotion] }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Storytelling - L'art de la braise"
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-center px-6 py-32 sm:px-12 md:px-20 select-none"
      style={{ background: "var(--color-background)" }}
    >
      {/* ── Vidéo de braise incandescente optimisée GPU (mix-blend-screen direct, sans filtre SVG lourd) ── */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {richMotion ? (
          <video
            ref={videoRef}
            data-testid="storytelling-video"
            src="/loop-braise.mp4"
            poster="/images/braise-poster.jpg"
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover opacity-35 mix-blend-screen will-change-transform"
          />
        ) : (
          <Image
            data-testid="storytelling-poster"
            src="/images/braise-poster.jpg"
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-35"
          />
        )}
        {/* Masque dégradé pour fusion absolue dans le noir */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-black/70 to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0a0a09_85%)]" />
      </div>

      {/* ── Gigantesque typographie d'arrière-plan en texte creux (-webkit-text-stroke) ── */}
      <div
        aria-hidden="true"
        className="font-clash pointer-events-none absolute -top-8 left-4 right-4 z-[1] select-none overflow-hidden text-[13vw] font-black uppercase leading-none tracking-tighter text-transparent opacity-25 whitespace-nowrap [-webkit-text-stroke:1.5px_#ff4500] will-change-transform"
      >
        400 °C · FLAMME VIVE
      </div>

      {/* ── Contenu Brut & Asymétrique épuré ── */}
      <div
        ref={contentRef}
        className="relative z-10 mx-auto w-full max-w-6xl text-left will-change-[transform,opacity]"
      >
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <div className="flex items-center gap-3 font-plex-mono text-xs tracking-[0.25em] text-accent-braise uppercase">
            <span>La règle d&apos;Abidjan</span>
          </div>
          <span className="hidden sm:inline text-white/30">•</span>
          <span className="font-plex-mono text-xs uppercase tracking-widest text-neutral-300 font-medium">
            « Quand la viande rencontre le vrai goût ! »
          </span>
        </div>

        {/* Typographie Massive Asymétrique avec texte creux */}
        <h2 className="font-clash text-4xl sm:text-6xl md:text-7xl lg:text-[7vw] font-black uppercase tracking-tight text-foreground leading-[0.88] mb-12">
          LE CHARBON PARLE.<br />
          <span className="text-transparent [-webkit-text-stroke:1.5px_#ff4500]">
            LA VIANDE ÉCOUTE.
          </span><br />
          <span className="text-white/80">400 DEGRÉS. ZÉRO TRICHE.</span>
        </h2>

        {/* Grille Asymétrique & Copywriting Percutant avec Manifeste Officiel */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-neutral-300 font-sans text-base sm:text-lg leading-relaxed">
          <div className="md:col-span-7 space-y-6">
            <p className="border-l-2 border-accent-braise pl-5 text-white text-lg sm:text-2xl font-medium leading-snug">
              Nous ne faisons pas que griller.<br />
              Nous célébrons le choc thermique originel.
            </p>
            <p className="font-satoshi text-neutral-300 text-base sm:text-lg leading-relaxed">
              Nous ne faisons pas que griller la viande : nous révélons son âme. 
              24 heures de marinade brute dans nos épices sombres et ail sauvage écrasé, 
              puis la grille ardente chauffée au bois dur d&apos;ébène. 
              Le feu scelle les sucs en un souffle. La croûte crépite, le cœur s&apos;attendrit.
              Ici, chaque braise obéit à une seule exigence : le vrai goût, sans compromis.
            </p>
          </div>

          <div className="md:col-span-5 flex flex-col justify-between border-t md:border-t-0 md:border-l border-white/15 pt-6 md:pt-0 md:pl-8">
            <blockquote className="font-clash text-xl sm:text-2xl text-foreground font-bold uppercase tracking-normal leading-snug">
              « Le fer marque. La fumée pénètre. La braise dicte sa loi. »
            </blockquote>
            <div className="mt-8 font-plex-mono text-xs uppercase tracking-widest text-accent-braise">
              — Serment Texas GrillZ Abidjan
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
