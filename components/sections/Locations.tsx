"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { succursales } from "@/lib/data/succursales";

gsap.registerPlugin(ScrollTrigger);

interface LocationsProps {
  isAppReady?: boolean;
}

export function Locations({ isAppReady = true }: LocationsProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [activeBranchId, setActiveBranchId] = useState<string>(succursales[0]?.id ?? "");

  useGSAP(
    () => {
      if (!isAppReady || !sectionRef.current || !glowRef.current) return;

      // ── ScrollTrigger for Refresh Orchestration (Priority 0) ──
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top bottom",
        end: "bottom top",
        refreshPriority: 0,
      });

      // ── Lueur de Braise: Pulsing Opacity (10% to 30%) ──
      gsap.fromTo(
        glowRef.current,
        { opacity: 0.1 },
        {
          opacity: 0.3,
          duration: 2.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        }
      );

      // ── Lueur de Braise: Slow Mouse Tracking ──
      const glow = glowRef.current;
      const xTo = gsap.quickTo(glow, "x", { duration: 0.9, ease: "power2.out" });
      const yTo = gsap.quickTo(glow, "y", { duration: 0.9, ease: "power2.out" });

      // Initial center position
      const rect = sectionRef.current.getBoundingClientRect();
      xTo(rect.width / 2);
      yTo(rect.height / 3);

      const onMouseMove = (e: MouseEvent) => {
        if (!sectionRef.current) return;
        const currentRect = sectionRef.current.getBoundingClientRect();
        xTo(e.clientX - currentRect.left);
        yTo(e.clientY - currentRect.top);
      };

      const sectionEl = sectionRef.current;
      sectionEl.addEventListener("mousemove", onMouseMove);

      return () => {
        sectionEl.removeEventListener("mousemove", onMouseMove);
      };
    },
    { scope: sectionRef, dependencies: [isAppReady] }
  );

  return (
    <section
      ref={sectionRef}
      id="succursales"
      aria-label="Succursales Texas Grillz"
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-center px-6 sm:px-12 md:px-20 py-32 bg-[#0a0a09] select-none"
    >
      {/* ── Lueur de Braise (Radial Gradient Glowing Mouse Follower) ── */}
      <div
        ref={glowRef}
        data-testid="braise-glow"
        className="pointer-events-none absolute h-[550px] w-[550px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px] will-change-transform"
        style={{
          background: "radial-gradient(circle, #ff4500 0%, #8b0000 65%, transparent 100%)",
        }}
        aria-hidden="true"
      />

      {/* ── Header Titre Acte 6 ── */}
      <div className="relative z-10 mx-auto w-full max-w-6xl mb-16">
        <div className="flex items-center gap-3 font-plex-mono text-xs tracking-[0.25em] text-[#ff4500] uppercase mb-4">
          <span className="inline-block h-2 w-2 rounded-full bg-[#ff4500] animate-pulse shadow-[0_0_8px_#ff4500]" />
          <span>Acte 6 — Le Territoire d&apos;Abidjan</span>
        </div>
        <h2 className="font-clash text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-[#f4f4f0]">
          NOS 5 SUCCURSALES
        </h2>
        <p className="mt-3 font-plex-mono text-xs sm:text-sm uppercase tracking-wider text-neutral-400">
          Survoler une enseigne pour découvrir son ambiance et ses zones de livraison
        </p>
      </div>

      {/* ── Liste Interactive en Typographie Géante ── */}
      <div className="relative z-10 mx-auto w-full max-w-6xl divide-y divide-white/10 border-y border-white/10">
        {succursales.map((succursale, idx) => {
          const isActive = activeBranchId === succursale.id;
          const num = String(idx + 1).padStart(2, "0");

          return (
            <div
              key={succursale.id}
              data-testid={`branch-item-${succursale.id}`}
              onMouseEnter={() => setActiveBranchId(succursale.id)}
              className="group relative flex flex-col py-8 sm:py-10 transition-colors duration-300 cursor-pointer"
            >
              {/* Ligne principale : Numéro + Titre Géant + Flèche */}
              <div className="flex items-baseline justify-between gap-6">
                <div className="flex items-baseline gap-4 sm:gap-8">
                  <span className="font-plex-mono text-sm sm:text-base text-[#ff4500] font-medium">
                    {num}
                  </span>
                  <h3
                    className={`font-clash text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black uppercase tracking-tight transition-all duration-300 ${
                      isActive
                        ? "text-[#f4f4f0] translate-x-2"
                        : "text-neutral-500 group-hover:text-neutral-300"
                    }`}
                  >
                    {succursale.name}
                  </h3>
                </div>

                <div
                  className={`font-plex-mono text-xl sm:text-3xl text-[#ff4500] transition-transform duration-300 ${
                    isActive ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0 group-hover:opacity-60"
                  }`}
                >
                  →
                </div>
              </div>

              {/* Détails révélés au survol (Ambiance + Zones) */}
              <div
                className={`overflow-hidden transition-all duration-500 ease-out ${
                  isActive ? "max-h-40 opacity-100 mt-4" : "max-h-0 opacity-0 mt-0"
                }`}
              >
                <div className="pl-8 sm:pl-16 grid grid-cols-1 md:grid-cols-12 gap-4 text-sm font-sans text-neutral-300">
                  <p className="md:col-span-6 font-medium text-white italic">
                    « {succursale.ambiance.fr} »
                  </p>
                  <p className="md:col-span-6 font-plex-mono text-xs text-neutral-400 uppercase tracking-wider">
                    <span className="text-[#ff4500]">Livraison :</span> {succursale.zonesCovered.join(" • ")}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
