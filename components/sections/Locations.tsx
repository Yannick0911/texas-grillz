"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { succursales } from "@/lib/data/succursales";
import { useLanguage } from "@/lib/i18n/LanguageContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// 5 Orbital angles around Abidjan central hub (degrees)
// -90°: Top (Zone 4)
// -18°: Top-Right (Riviera Jardin)
// 54°: Bottom-Right (Deux-Plateaux)
// 126°: Bottom-Left (Cité des Arts)
// 198°: Top-Left (Yopougon)
const ORBITAL_ANGLES = [-90, -18, 54, 126, 198];

interface LocationsProps {
  isAppReady?: boolean;
}

export function Locations({ isAppReady = true }: LocationsProps) {
  const { locale } = useLanguage();
  const sectionRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const orbitalContainerRef = useRef<HTMLDivElement>(null);
  const centralMapRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<(HTMLButtonElement | null)[]>([]);

  const [activeBranchId, setActiveBranchId] = useState<string>(succursales[0]?.id ?? "");
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [radius, setRadius] = useState(250);

  const activeBranch =
    succursales.find((s) => s.id === activeBranchId) ?? succursales[0];

  // Responsive orbital radius calculation
  useEffect(() => {
    const updateRadius = () => {
      const w = window.innerWidth;
      if (w < 640) {
        setRadius(140);
      } else if (w < 1024) {
        setRadius(200);
      } else {
        setRadius(260);
      }
    };
    updateRadius();
    window.addEventListener("resize", updateRadius, { passive: true });
    return () => window.removeEventListener("resize", updateRadius);
  }, []);

  useGSAP(
    () => {
      if (!isAppReady || !sectionRef.current || !glowRef.current) return;

      // ── ScrollTrigger for Refresh Orchestration & Smooth Entrance ──
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 80%",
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
          force3D: true,
          ease: "sine.inOut",
        }
      );

      // ── Lueur de Braise: Slow Mouse Tracking ──
      const glow = glowRef.current;
      const xTo = gsap.quickTo(glow, "x", { duration: 0.9, ease: "power2.out" });
      const yTo = gsap.quickTo(glow, "y", { duration: 0.9, ease: "power2.out" });

      const onMouseMove = (e: MouseEvent) => {
        if (!sectionRef.current) return;
        const rect = sectionRef.current.getBoundingClientRect();
        xTo(e.clientX - rect.left);
        yTo(e.clientY - rect.top);
      };

      const sectionEl = sectionRef.current;
      sectionEl.addEventListener("mousemove", onMouseMove);

      return () => {
        sectionEl.removeEventListener("mousemove", onMouseMove);
      };
    },
    { scope: sectionRef, dependencies: [isAppReady] }
  );

  // ── Dramatic Zoom In / Out Timeline on Branch Selection ──
  const handleSelectBranch = (id: string) => {
    setActiveBranchId(id);
    setIsDetailOpen(true);

    if (centralMapRef.current) {
      gsap.to(centralMapRef.current, {
        scale: 2.1,
        opacity: 0.4,
        force3D: true,
        duration: 0.7,
        ease: "power3.out",
      });
    }

    nodesRef.current.forEach((node, idx) => {
      if (!node) return;
      const branch = succursales[idx];
      const isSelected = branch.id === id;

      gsap.to(node, {
        opacity: isSelected ? 1 : 0.18,
        scale: isSelected ? 1.15 : 0.85,
        force3D: true,
        duration: 0.5,
        ease: "power2.out",
      });
    });
  };

  const handleCloseDetail = () => {
    setIsDetailOpen(false);

    if (centralMapRef.current) {
      gsap.to(centralMapRef.current, {
        scale: 1.0,
        opacity: 0.85,
        force3D: true,
        duration: 0.6,
        ease: "power3.out",
      });
    }

    nodesRef.current.forEach((node) => {
      if (!node) return;
      gsap.to(node, {
        opacity: 1,
        scale: 1.0,
        force3D: true,
        duration: 0.5,
        ease: "power2.out",
      });
    });
  };

  return (
    <section
      ref={sectionRef}
      id="succursales"
      aria-label="Succursales Texas Grillz"
      className="relative min-h-[140vh] w-full overflow-hidden flex flex-col items-center justify-center px-4 sm:px-8 md:px-16 py-28 bg-[#0a0a09] select-none"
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

      {/* ── Section Header ── */}
      <div className="relative z-10 mx-auto w-full max-w-6xl text-center mb-12 sm:mb-16">
        <div className="inline-flex items-center gap-3 font-plex-mono text-xs tracking-[0.25em] text-[#ff4500] uppercase mb-3">
          <span className="inline-block h-2 w-2 rounded-full bg-[#ff4500] animate-pulse shadow-[0_0_8px_#ff4500]" />
          <span>Acte 6 — Carte Orbitale d&apos;Abidjan</span>
        </div>

        <h2 className="font-clash text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-[#f4f4f0]">
          LE RÉSEAU TEXAS GRILLZ
        </h2>

        <p className="mt-3 font-plex-mono text-xs sm:text-sm uppercase tracking-wider text-neutral-400 max-w-xl mx-auto">
          5 foyers incandescents connectés en temps réel • Cliquez sur une succursale pour activer le radar
        </p>
      </div>

      {/* ── Master Orbital Stage Container ── */}
      <div
        ref={orbitalContainerRef}
        className="relative z-10 flex items-center justify-center w-full max-w-5xl h-[560px] sm:h-[640px] md:h-[720px]"
      >
        {/* ── Central Tactical Map Hub (Abidjan Coordinates & Radar Core) ── */}
        <div
          ref={centralMapRef}
          aria-hidden="true"
          className="pointer-events-none absolute flex items-center justify-center h-[260px] w-[260px] sm:h-[340px] sm:w-[340px] md:h-[400px] md:w-[400px] rounded-full border border-white/10 will-change-transform"
          style={{
            background: "radial-gradient(circle, rgba(255,69,0,0.12) 0%, rgba(20,15,12,0.6) 60%, transparent 100%)",
          }}
        >
          {/* Outer rotating dashed ring */}
          <div className="absolute inset-0 rounded-full border border-dashed border-[#ff4500]/30 animate-[spin_40s_linear_infinite]" />

          {/* Secondary concentric tactical range ring */}
          <div className="absolute inset-8 rounded-full border border-white/10" />
          <div className="absolute inset-20 rounded-full border border-[#ff4500]/20" />

          {/* Crosshairs & Sector Markings */}
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[1px] bg-gradient-to-b from-transparent via-white/15 to-transparent" />
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent" />

          {/* Radar sweeping scanline */}
          <div
            className="absolute inset-0 rounded-full pointer-events-none opacity-40 animate-[spin_8s_linear_infinite]"
            style={{
              background: "conic-gradient(from 0deg at 50% 50%, rgba(255,69,0,0.4) 0deg, transparent 60deg, transparent 360deg)",
            }}
          />

          {/* Glowing Abidjan Center Beacon */}
          <div className="relative flex flex-col items-center justify-center text-center px-4">
            <span className="h-3 w-3 rounded-full bg-[#ff4500] animate-ping shadow-[0_0_15px_#ff4500]" />
            <span className="mt-3 font-clash text-xs sm:text-sm font-bold tracking-widest text-[#f4f4f0] uppercase">
              SECTEUR ABIDJAN
            </span>
            <span className="font-plex-mono text-[9px] sm:text-[10px] tracking-wider text-[#ff4500] mt-0.5">
              5°20&apos;N • 4°01&apos;W
            </span>
          </div>
        </div>

        {/* ── 5 Orbital Satellites (Branches positioned via pure trigonometry) ── */}
        {succursales.map((succursale, idx) => {
          const angleDeg = ORBITAL_ANGLES[idx] ?? 0;
          const rad = (angleDeg * Math.PI) / 180;
          const x = Math.round(radius * Math.cos(rad));
          const y = Math.round(radius * Math.sin(rad));

          const isSelected = activeBranchId === succursale.id;
          const num = String(idx + 1).padStart(2, "0");

          return (
            <button
              key={succursale.id}
              ref={(el) => {
                nodesRef.current[idx] = el;
              }}
              type="button"
              data-testid={`branch-item-${succursale.id}`}
              onClick={() => handleSelectBranch(succursale.id)}
              onMouseEnter={() => setActiveBranchId(succursale.id)}
              className={`group absolute flex flex-col items-center justify-center cursor-pointer transition-colors duration-300 will-change-transform ${
                isSelected ? "z-30" : "z-20"
              }`}
              style={{
                transform: `translate3d(${x}px, ${y}px, 0)`,
              }}
              aria-label={`Succursale ${succursale.name}`}
            >
              {/* Tactical Satellite Beacon Badge */}
              <div
                className={`relative flex items-center gap-2.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border transition-all duration-300 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.8)] ${
                  isSelected
                    ? "border-[#ff4500] bg-[#ff4500]/20 shadow-[0_0_20px_rgba(255,69,0,0.4)]"
                    : "border-white/20 bg-black/70 hover:border-[#ff4500]/60 hover:bg-black/90"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                    isSelected ? "bg-[#ff4500] animate-pulse" : "bg-neutral-500 group-hover:bg-[#ff4500]"
                  }`}
                />
                <span className="font-plex-mono text-[10px] sm:text-xs text-[#ff4500] font-bold">
                  {num}
                </span>
                <span className="font-clash text-xs sm:text-sm font-semibold tracking-wide text-[#f4f4f0] whitespace-nowrap">
                  {succursale.name}
                </span>
              </div>

              {/* Sub-label showing delivery commune */}
              <span className="mt-1 font-plex-mono text-[9px] sm:text-[10px] text-neutral-400 uppercase tracking-widest opacity-80 group-hover:opacity-100">
                {succursale.zonesCovered[0]}
              </span>
            </button>
          );
        })}

        {/* ── Interactive Detail Modal Overlay (Smooth GSAP Scale In) ── */}
        <div
          data-testid="branch-detail-overlay"
          className={`absolute z-40 max-w-lg w-[90%] sm:w-[480px] p-6 sm:p-8 rounded-2xl border border-white/20 bg-[#12100e]/95 backdrop-blur-xl shadow-[0_20px_60px_rgba(0,0,0,0.9)] transition-all duration-500 ${
            isDetailOpen
              ? "scale-100 opacity-100 pointer-events-auto"
              : "scale-90 opacity-0 pointer-events-none"
          }`}
        >
          <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff4500] animate-ping" />
              <span className="font-plex-mono text-xs uppercase tracking-widest text-[#ff4500] font-bold">
                SUCCURSALE ACTIVE
              </span>
            </div>
            <button
              type="button"
              onClick={handleCloseDetail}
              className="text-xs font-plex-mono text-neutral-400 hover:text-white uppercase tracking-wider transition-colors cursor-pointer px-2 py-1 rounded border border-white/10"
            >
              ✕ Fermer
            </button>
          </div>

          <h3 className="font-clash text-2xl sm:text-3xl font-black uppercase text-[#f4f4f0] tracking-tight mb-3">
            {activeBranch.name}
          </h3>

          <p className="font-satoshi text-sm sm:text-base text-neutral-300 italic mb-4 leading-relaxed">
            « {activeBranch.ambiance[locale] ?? activeBranch.ambiance.fr} »
          </p>

          <div className="space-y-3 font-plex-mono text-xs mb-6">
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <span className="text-[#ff4500] font-bold uppercase tracking-wider block mb-1">
                ZONES DE LIVRAISON EXPRESS :
              </span>
              <span className="text-neutral-300 leading-relaxed">
                {activeBranch.zonesCovered.join(" • ")}
              </span>
            </div>

            <div className="flex items-center justify-between text-neutral-400 text-[11px] pt-1">
              <span>SERVICE CONTINU : 11H00 – 00H00</span>
              <span className="text-[#ff4500]">VEN/SAM : 02H00</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={`https://wa.me/?text=Bonjour%20Texas%20GrillZ%20(${encodeURIComponent(
                activeBranch.name
              )})%20je%20souhaite%20commander`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 text-center font-plex-mono text-xs uppercase tracking-widest font-bold py-3.5 px-4 rounded-full bg-[#ff4500] hover:bg-[#e03d00] text-white transition-all shadow-[0_0_20px_rgba(255,69,0,0.4)]"
            >
              COMMANDER SUR WHATSAPP →
            </a>
            <button
              type="button"
              onClick={handleCloseDetail}
              className="font-plex-mono text-xs uppercase tracking-widest py-3 px-4 rounded-full border border-white/20 hover:border-white text-neutral-300 transition-colors"
            >
              RETOUR
            </button>
          </div>
        </div>
      </div>

      {/* ── Bottom Summary List (Accessibility & Desktop Fallback) ── */}
      <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-4 max-w-4xl mx-auto">
        {succursales.map((s) => (
          <button
            key={`pill-${s.id}`}
            type="button"
            onClick={() => handleSelectBranch(s.id)}
            className={`font-plex-mono text-[11px] uppercase tracking-wider px-3 py-1 rounded-full border transition-all cursor-pointer ${
              activeBranchId === s.id
                ? "border-[#ff4500] text-[#ff4500] bg-[#ff4500]/10"
                : "border-white/10 text-neutral-400 hover:text-white"
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
    </section>
  );
}
