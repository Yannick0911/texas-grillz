"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { succursales } from "@/lib/data/succursales";
import { useLanguage } from "@/lib/i18n/LanguageContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ── Realistic Abidjan Map Coordinates (%) ──────────────────────────────────
// Abidjan layout:
// - Yopougon (West across Banco Bay): 20% X, 38% Y
// - Cité des Arts (Cocody South-West / University): 48% X, 46% Y
// - Deux-Plateaux (Cocody North / Vallon): 55% X, 22% Y
// - Riviera Jardin (Cocody East towards Bingerville): 80% X, 34% Y
// - Zone 4 (Marcory / Biétry South of Ébrié Lagoon): 54% X, 72% Y
const BRANCH_COORDINATES: Record<string, { x: number; y: number; subDistrict: string }> = {
  "zone-4": { x: 54, y: 72, subDistrict: "Marcory • Biétry" },
  "riviera-jardin": { x: 80, y: 34, subDistrict: "Cocody • Riviera 1" },
  "deux-plateaux": { x: 55, y: 22, subDistrict: "Cocody • Vallon" },
  "yopougon": { x: 20, y: 38, subDistrict: "Maroc • Niangon" },
  "cite-des-arts": { x: 48, y: 46, subDistrict: "Cocody • Université" },
};

interface LocationsProps {
  isAppReady?: boolean;
}

export function Locations({ isAppReady = true }: LocationsProps) {
  const { locale } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const mapWrapperRef = useRef<HTMLDivElement>(null);
  const mapSvgRef = useRef<SVGSVGElement>(null);
  const nodesRef = useRef<(HTMLButtonElement | null)[]>([]);

  const [activeBranchId, setActiveBranchId] = useState<string>("zone-4");
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const activeBranch =
    succursales.find((s) => s.id === activeBranchId) ?? succursales[0];

  useGSAP(
    () => {
      if (!isAppReady || !sectionRef.current || !glowRef.current) return;

      // ── Ambient Braise Glow Pulse ──
      gsap.fromTo(
        glowRef.current,
        { opacity: 0.12 },
        {
          opacity: 0.32,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          force3D: true,
          ease: "sine.inOut",
        }
      );

      // ── Mouse-Following Heat Halo ──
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

  // ── Tactical Zoom Timeline upon Branch Selection ──
  const handleSelectBranch = (id: string) => {
    setActiveBranchId(id);
    setIsDetailOpen(true);

    const coord = BRANCH_COORDINATES[id] ?? { x: 50, y: 50 };

    if (mapWrapperRef.current) {
      gsap.to(mapWrapperRef.current, {
        scale: 1.75,
        transformOrigin: `${coord.x}% ${coord.y}%`,
        duration: 0.75,
        force3D: true,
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
        duration: 0.45,
        force3D: true,
        ease: "power2.out",
      });
    });
  };

  const handleCloseDetail = () => {
    setIsDetailOpen(false);

    if (mapWrapperRef.current) {
      gsap.to(mapWrapperRef.current, {
        scale: 1,
        transformOrigin: "50% 50%",
        duration: 0.6,
        force3D: true,
        ease: "power3.inOut",
      });
    }

    nodesRef.current.forEach((node) => {
      if (!node) return;
      gsap.to(node, {
        opacity: 1,
        scale: 1,
        duration: 0.45,
        force3D: true,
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
      {/* ── Background Braise Heat Glow ── */}
      <div
        ref={glowRef}
        data-testid="braise-glow"
        aria-hidden="true"
        className="pointer-events-none absolute h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 69, 0, 0.45) 0%, rgba(139, 0, 0, 0.25) 60%, transparent 100%)",
        }}
      />

      {/* ── Section Header ── */}
      <div className="relative z-10 mx-auto w-full max-w-6xl text-center mb-10 sm:mb-14">
        <div className="inline-flex items-center gap-3 font-plex-mono text-xs tracking-[0.25em] text-[#ff4500] uppercase mb-3">
          <span className="inline-block h-2 w-2 rounded-full bg-[#ff4500] animate-pulse shadow-[0_0_8px_#ff4500]" />
          <span>Acte 6 — Carte Géographique d&apos;Abidjan</span>
        </div>

        <h2 className="font-clash text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-[#f4f4f0]">
          LE RÉSEAU TEXAS GRILLZ
        </h2>

        <p className="mt-3 font-plex-mono text-xs sm:text-sm uppercase tracking-wider text-neutral-400 max-w-xl mx-auto">
          5 foyers incandescents connectés sur la lagune Ébrié • Cliquez sur une succursale pour inspecter la zone
        </p>
      </div>

      {/* ── Abidjan SVG Map Interactive Viewport ── */}
      <div className="relative z-10 flex items-center justify-center w-full max-w-5xl h-[560px] sm:h-[640px] md:h-[700px] rounded-3xl border border-white/10 bg-[#0d0d0c]/80 backdrop-blur-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
        {/* Coordinates Watermark */}
        <div className="absolute top-6 left-6 z-20 flex flex-col font-plex-mono text-[10px] sm:text-xs text-white/40 tracking-widest uppercase">
          <span className="text-[#ff4500] font-semibold">SECTEUR ABIDJAN</span>
          <span>5°20&apos;N • 4°01&apos;W</span>
          <span className="mt-1 text-white/20">DATUM WGS84 // GRID EPSG:4326</span>
        </div>

        <div className="absolute top-6 right-6 z-20 font-plex-mono text-[10px] sm:text-xs text-white/40 tracking-widest uppercase">
          <span>5 FOYERS ACTIFS</span>
        </div>

        {/* ── Transformable Map Canvas Wrapper ── */}
        <div
          ref={mapWrapperRef}
          className="relative w-full h-full will-change-transform transition-[transform-origin]"
          style={{ transformOrigin: "50% 50%" }}
        >
          {/* ── Minimalist SVG Contours of Abidjan & Ébrié Lagoon ── */}
          <svg
            ref={mapSvgRef}
            viewBox="0 0 1000 650"
            className="absolute inset-0 w-full h-full pointer-events-none opacity-80"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              <linearGradient id="lagoonGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff4500" stopOpacity="0.08" />
                <stop offset="50%" stopColor="#ffa500" stopOpacity="0.03" />
                <stop offset="100%" stopColor="#0a0a09" stopOpacity="0.0" />
              </linearGradient>
              <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.8" />
              </pattern>
            </defs>

            {/* Tactical Grid Background */}
            <rect width="1000" height="650" fill="url(#grid)" />

            {/* Ébrié Lagoon Shorelines & Water Bodies */}
            {/* North Shore (Yopougon -> Banco Bay -> Cocody -> Riviera) */}
            <path
              d="M 50,220 C 120,240 180,260 210,250 C 240,240 260,180 270,120 C 275,80 320,80 330,130 C 340,190 380,280 430,290 C 470,300 480,260 510,260 C 540,260 570,300 630,300 C 690,300 750,230 820,220 C 880,210 930,240 980,260"
              fill="none"
              stroke="rgba(255, 69, 0, 0.35)"
              strokeWidth="1.8"
            />

            {/* Banco Bay Inner Water (Nature reserve inlet) */}
            <path
              d="M 270,120 C 285,60 305,60 320,100 C 330,140 330,180 320,210 C 300,240 280,200 270,120 Z"
              fill="url(#lagoonGlow)"
              stroke="rgba(255, 69, 0, 0.2)"
              strokeWidth="1"
              strokeDasharray="4 4"
            />

            {/* Cocody Bay Inlet */}
            <path
              d="M 470,300 C 480,240 500,220 520,250 C 530,270 520,295 495,300 Z"
              fill="url(#lagoonGlow)"
              stroke="rgba(255, 69, 0, 0.25)"
              strokeWidth="1.2"
            />

            {/* Main Central Ébrié Lagoon Body */}
            <path
              d="M 60,330 C 150,330 220,310 270,330 C 340,350 410,380 470,390 C 540,400 610,360 670,350 C 740,340 820,380 940,350 L 980,420 C 890,450 820,430 750,420 C 680,410 620,440 550,450 C 470,460 410,430 330,420 C 250,410 160,430 60,400 Z"
              fill="url(#lagoonGlow)"
              stroke="rgba(255, 69, 0, 0.4)"
              strokeWidth="1.5"
            />

            {/* South Shore (Marcory / Zone 4 / Biétry / Koumassi) */}
            <path
              d="M 80,440 C 180,440 260,430 330,440 C 400,450 460,490 530,490 C 600,490 660,460 740,460 C 810,460 880,490 960,480"
              fill="none"
              stroke="rgba(255, 69, 0, 0.35)"
              strokeWidth="1.8"
            />

            {/* Vridi Canal (Opening south into Atlantic Ocean) */}
            <path
              d="M 430,490 L 430,590 M 470,490 L 470,590"
              fill="none"
              stroke="rgba(255, 69, 0, 0.3)"
              strokeWidth="1.4"
              strokeDasharray="3 3"
            />

            {/* Atlantic Ocean Coastline (South) */}
            <path
              d="M 40,590 C 250,600 420,590 430,590 M 470,590 C 600,590 780,600 960,590"
              fill="none"
              stroke="rgba(255, 255, 255, 0.2)"
              strokeWidth="1.2"
            />

            {/* Tactile Bridges (Houphouët-Boigny, HKB, De Gaulle) connecting North to South */}
            <line x1="480" y1="380" x2="480" y2="445" stroke="rgba(255,255,255,0.25)" strokeWidth="2" strokeDasharray="2 3" />
            <line x1="520" y1="375" x2="520" y2="445" stroke="rgba(255,255,255,0.25)" strokeWidth="2" strokeDasharray="2 3" />
            <line x1="640" y1="355" x2="640" y2="455" stroke="rgba(255,69,0,0.4)" strokeWidth="2" strokeDasharray="3 3" />

            {/* Texas Grillz Network Interconnect lines between all 5 branches */}
            <path
              d="M 200,247 L 480,299 L 550,143 L 800,221 L 540,468 Z"
              fill="none"
              stroke="rgba(255, 69, 0, 0.2)"
              strokeWidth="1"
              strokeDasharray="6 6"
            />

            {/* Geographic Labels */}
            <text x="300" y="150" fill="rgba(255,255,255,0.2)" fontSize="9" fontFamily="monospace" letterSpacing="0.2em">
              BAIE DU BANCO
            </text>
            <text x="490" y="360" fill="rgba(255,69,0,0.35)" fontSize="11" fontFamily="monospace" letterSpacing="0.3em" fontWeight="bold">
              LAGUNE ÉBRIÉ
            </text>
            <text x="480" y="620" fill="rgba(255,255,255,0.25)" fontSize="10" fontFamily="monospace" letterSpacing="0.25em">
              OCÉAN ATLANTIQUE
            </text>
            <text x="442" y="550" fill="rgba(255,69,0,0.4)" fontSize="8" fontFamily="monospace" letterSpacing="0.2em">
              CANAL DE VRIDI
            </text>
          </svg>

          {/* ── 5 Interactive Texas Grillz Branches (Realistic Geographical Locations) ── */}
          {succursales.map((succursale, idx) => {
            const coord = BRANCH_COORDINATES[succursale.id] ?? { x: 50, y: 50, subDistrict: "" };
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
                className={`group absolute flex flex-col items-center justify-center cursor-pointer transition-all duration-300 will-change-transform ${
                  isSelected ? "z-30" : "z-20"
                }`}
                style={{
                  left: `${coord.x}%`,
                  top: `${coord.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
                aria-label={`Succursale ${succursale.name}`}
              >
                {/* Pulsing Beacon Hotspot */}
                <div
                  className={`relative flex items-center gap-2.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border transition-all duration-300 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.8)] ${
                    isSelected
                      ? "border-[#ff4500] bg-[#ff4500]/25 shadow-[0_0_25px_rgba(255,69,0,0.6)] ring-2 ring-[#ff4500]/40"
                      : "border-white/20 bg-black/80 hover:border-[#ff4500]/70 hover:bg-black/95"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full transition-colors duration-300 ${
                      isSelected
                        ? "bg-[#ff4500] animate-ping"
                        : "bg-neutral-500 group-hover:bg-[#ff4500]"
                    }`}
                  />
                  <span className="font-plex-mono text-[10px] sm:text-xs text-[#ff4500] font-bold">
                    {num}
                  </span>
                  <span className="font-clash text-xs sm:text-sm font-semibold tracking-wide text-[#f4f4f0] whitespace-nowrap">
                    {succursale.name}
                  </span>
                </div>

                {/* Sub-district label below tag */}
                <span className="mt-1 font-plex-mono text-[9px] sm:text-[10px] text-neutral-400 uppercase tracking-widest opacity-80 group-hover:opacity-100 whitespace-nowrap bg-black/40 px-2 py-0.5 rounded-md">
                  {coord.subDistrict}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── Active Branch Detail Modal / Overlay (Visible on Click) ── */}
        {isDetailOpen && (
          <div
            data-testid="branch-detail-overlay"
            className="absolute z-40 inset-x-4 bottom-4 sm:inset-auto sm:right-8 sm:bottom-8 sm:max-w-md w-full bg-[#141413]/95 border border-[#ff4500]/50 rounded-2xl p-6 backdrop-blur-xl shadow-[0_15px_50px_rgba(0,0,0,0.9)] animate-in fade-in duration-300"
          >
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 font-plex-mono text-xs text-[#ff4500] uppercase tracking-widest font-semibold">
                <span className="h-2 w-2 rounded-full bg-[#ff4500] animate-pulse" />
                <span>Succursale Active</span>
              </div>
              <button
                type="button"
                onClick={handleCloseDetail}
                className="text-neutral-400 hover:text-white font-plex-mono text-xs uppercase tracking-wider px-2 py-1 rounded border border-white/10 hover:border-white/30 transition-colors cursor-pointer"
              >
                ✕ Fermer
              </button>
            </div>

            <h3 className="font-clash text-2xl sm:text-3xl font-black uppercase text-[#f4f4f0] tracking-tight mb-2">
              {activeBranch.name}
            </h3>

            <p className="font-sans text-xs sm:text-sm text-neutral-300 italic mb-4">
              « {activeBranch.ambiance[locale] ?? activeBranch.ambiance.fr} »
            </p>

            <div className="bg-black/60 rounded-xl p-3 mb-4 border border-white/5 font-plex-mono text-[11px] text-neutral-300">
              <span className="text-[#ff4500] block font-semibold uppercase tracking-wider mb-1">
                Zones de Livraison Express :
              </span>
              <span>{activeBranch.zonesCovered.join(" • ")}</span>
            </div>

            <div className="flex items-center justify-between font-plex-mono text-[10px] uppercase text-neutral-400 mb-5">
              <span>Service continu : 11h00 – 00h00</span>
              <span className="text-[#ff4500]">Ven/Sam : 02h00</span>
            </div>

            <div className="flex items-center gap-3">
              <a
                href="https://wa.me/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center font-plex-mono text-xs font-bold uppercase tracking-wider py-3 px-4 rounded-xl bg-[#ff4500] hover:bg-[#ff5e1a] text-white transition-all shadow-[0_0_20px_rgba(255,69,0,0.4)] cursor-pointer"
              >
                Commander sur WhatsApp →
              </a>
              <button
                type="button"
                onClick={handleCloseDetail}
                className="font-plex-mono text-xs uppercase tracking-wider py-3 px-4 rounded-xl border border-white/20 hover:border-white/40 text-neutral-300 hover:text-white transition-colors cursor-pointer"
              >
                Retour
              </button>
            </div>
          </div>
        )}

        {/* ── Active Hover Status Bar (Subtle HUD Bar at bottom of map) ── */}
        {!isDetailOpen && (
          <div className="absolute bottom-4 left-6 right-6 z-20 hidden sm:flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-3 bg-black/70 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 shadow-lg">
              <span className="h-2 w-2 rounded-full bg-[#ff4500] animate-pulse" />
              <span className="font-plex-mono text-xs text-[#f4f4f0] font-semibold">
                {activeBranch.name} :
              </span>
              <span className="font-sans text-xs text-neutral-300 italic">
                « {activeBranch.ambiance[locale] ?? activeBranch.ambiance.fr} »
              </span>
            </div>
            <div className="font-plex-mono text-[10px] text-white/40 uppercase tracking-wider bg-black/50 px-3 py-1.5 rounded-full border border-white/5">
              Cliquez pour inspecter la zone
            </div>
          </div>
        )}
      </div>

      {/* ── Quick Selector Pills at bottom ── */}
      <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-2 max-w-3xl">
        {succursales.map((branch) => {
          const isSelected = activeBranchId === branch.id;
          return (
            <button
              key={branch.id}
              type="button"
              onClick={() => handleSelectBranch(branch.id)}
              className={`font-plex-mono text-[11px] uppercase tracking-wider px-3 py-1 rounded-full border transition-all cursor-pointer ${
                isSelected
                  ? "border-[#ff4500] text-[#ff4500] bg-[#ff4500]/10"
                  : "border-white/10 text-neutral-400 hover:text-white hover:border-white/30"
              }`}
            >
              {branch.name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
