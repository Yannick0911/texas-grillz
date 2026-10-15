"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { succursales } from "@/lib/data/succursales";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { waHref } from "@/lib/contact";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// ── Realistic Abidjan Map Coordinates (%) & Tactical Anchors ────────────────
const BRANCH_COORDINATES: Record<
  string,
  { x: number; y: number; subDistrict: string; gps: string; hudX: number; hudY: number }
> = {
  "zone-4": {
    x: 54,
    y: 72,
    subDistrict: "Marcory • Biétry",
    gps: "05°17'58\"N 03°59'32\"W",
    hudX: 840,
    hudY: 490,
  },
  "riviera-jardin": {
    x: 80,
    y: 34,
    subDistrict: "Cocody • Riviera 1",
    gps: "05°21'45\"N 03°57'12\"W",
    hudX: 620,
    hudY: 150,
  },
  "deux-plateaux": {
    x: 55,
    y: 22,
    subDistrict: "Cocody • Vallon",
    gps: "05°22'18\"N 03°59'50\"W",
    hudX: 790,
    hudY: 260,
  },
  "yopougon": {
    x: 20,
    y: 38,
    subDistrict: "Maroc • Niangon",
    gps: "05°20'10\"N 04°05'22\"W",
    hudX: 380,
    hudY: 170,
  },
  "cite-des-arts": {
    x: 48,
    y: 46,
    subDistrict: "Cocody • Université",
    gps: "05°20'35\"N 04°00'15\"W",
    hudX: 720,
    hudY: 420,
  },
};

interface LocationsProps {
  isAppReady?: boolean;
}

export function Locations({ isAppReady = true }: LocationsProps) {
  const { locale, t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const mapWrapperRef = useRef<HTMLDivElement>(null);
  const mapSvgRef = useRef<SVGSVGElement>(null);
  const hudPathRef = useRef<SVGPathElement>(null);
  const nodesRef = useRef<(HTMLButtonElement | null)[]>([]);

  const [activeBranchId, setActiveBranchId] = useState<string>("zone-4");

  const activeBranch =
    succursales.find((s) => s.id === activeBranchId) ?? succursales[0];
  const activeIdx = succursales.findIndex((s) => s.id === activeBranch.id);
  const orderHref = waHref(
    activeBranch.whatsappPhone,
    `Bonjour Texas GrillZ ${activeBranch.name}, je souhaite passer commande.`
  );
  const activeCoord = BRANCH_COORDINATES[activeBranch.id] ?? {
    x: 54,
    y: 72,
    subDistrict: "Abidjan Sud",
    gps: "05°18'00\"N 04°00'00\"W",
    hudX: 840,
    hudY: 490,
  };

  // SVG Coordinates (viewBox 1000 x 650)
  const nodeSvgX = activeCoord.x * 10;
  const nodeSvgY = activeCoord.y * 6.5;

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

  // ── Tactical Vector Path Animation (stroke-dashoffset lock-on) ──
  useGSAP(
    () => {
      if (!hudPathRef.current) return;
      const pathEl = hudPathRef.current;
      let pathLength = 500;
      try {
        if (typeof pathEl.getTotalLength === "function") {
          pathLength = pathEl.getTotalLength();
        }
      } catch {
        pathLength = 500;
      }

      gsap.fromTo(
        pathEl,
        { strokeDashoffset: pathLength, strokeDasharray: pathLength },
        {
          strokeDashoffset: 0,
          duration: 0.55,
          ease: "power3.out",
        }
      );
    },
    { dependencies: [activeBranchId] }
  );

  const handleSelectBranch = (id: string) => {
    setActiveBranchId(id);

    const coord = BRANCH_COORDINATES[id] ?? { x: 50, y: 50 };

    if (mapWrapperRef.current) {
      gsap.to(mapWrapperRef.current, {
        scale: 1.35,
        transformOrigin: `${coord.x}% ${coord.y}%`,
        duration: 0.65,
        force3D: true,
        ease: "power3.out",
      });
    }

    nodesRef.current.forEach((node, idx) => {
      if (!node) return;
      const branch = succursales[idx];
      const isSelected = branch.id === id;

      gsap.to(node, {
        opacity: isSelected ? 1 : 0.3,
        scale: isSelected ? 1.15 : 0.9,
        duration: 0.4,
        force3D: true,
        ease: "power2.out",
      });
    });
  };

  const handleResetZoom = () => {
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
        duration: 0.4,
        force3D: true,
        ease: "power2.out",
      });
    });
  };

  // HUD vector line connecting map beacon to HUD data anchor
  const midX = (nodeSvgX + activeCoord.hudX) / 2;
  const vectorPathD = `M ${nodeSvgX} ${nodeSvgY} L ${midX} ${nodeSvgY} L ${activeCoord.hudX} ${activeCoord.hudY}`;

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
      <div className="relative z-10 mx-auto w-full max-w-6xl text-center mb-8 sm:mb-12">
        <div className="inline-flex items-center font-plex-mono text-xs tracking-[0.25em] text-[#ff4500] uppercase mb-3">
          <span>Acte 6 — Carte Tactique d&apos;Abidjan</span>
        </div>

        <h2 className="font-clash text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight text-[#f4f4f0]">
          LE RÉSEAU TEXAS GRILLZ
        </h2>

        <p className="mt-3 font-plex-mono text-xs sm:text-sm uppercase tracking-wider text-neutral-400 max-w-xl mx-auto">
          5 foyers incandescents connectés sur la lagune Ébrié • Système de visée en temps réel
        </p>
      </div>

      {/* ── Abidjan SVG Map & HUD Viewport ── */}
      <div className="relative z-10 flex flex-col items-center justify-between w-full max-w-5xl rounded-3xl border border-white/10 bg-[#0d0d0c]/85 backdrop-blur-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
        {/* Tactical Map Area */}
        <div className="relative w-full h-[480px] sm:h-[560px] md:h-[620px] overflow-hidden">
          {/* Coordinates Watermark */}
          <div className="absolute top-6 left-6 z-20 flex flex-col font-plex-mono text-[10px] sm:text-xs text-white/40 tracking-widest uppercase pointer-events-none">
            <span className="text-[#ff4500] font-semibold">SECTEUR ABIDJAN</span>
            <span>5°20&apos;N • 4°01&apos;W</span>
            <span className="mt-1 text-white/20">DATUM WGS84 // GRID EPSG:4326</span>
          </div>

          <div className="absolute top-6 right-6 z-20 flex items-center gap-3 font-plex-mono text-[10px] sm:text-xs text-white/40 tracking-widest uppercase">
            <span className="text-emerald-400 font-bold">5 FOYERS ACTIFS</span>
            <button
              type="button"
              onClick={handleResetZoom}
              className="text-neutral-400 hover:text-white border border-white/10 px-2 py-0.5 rounded cursor-pointer transition-colors"
            >
              [ VUE GLOBALE ]
            </button>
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
              className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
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

              {/* Tactile Bridges connecting North to South */}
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

              {/* ── Dynamic Tactical HUD Vector Line (Active Target Lock) ── */}
              <g className="hud-vector-layer">
                {/* Target Beacon Reticle */}
                <circle cx={nodeSvgX} cy={nodeSvgY} r="9" fill="none" stroke="#ff4500" strokeWidth="1.2" opacity="0.8" />
                <circle cx={nodeSvgX} cy={nodeSvgY} r="3" fill="#ff4500" />
                <line x1={nodeSvgX - 15} y1={nodeSvgY} x2={nodeSvgX + 15} y2={nodeSvgY} stroke="#ff4500" strokeWidth="0.8" opacity="0.6" />
                <line x1={nodeSvgX} y1={nodeSvgY - 15} x2={nodeSvgX} y2={nodeSvgY + 15} stroke="#ff4500" strokeWidth="0.8" opacity="0.6" />

                {/* Animated Laser Leader Line */}
                <path
                  ref={hudPathRef}
                  d={vectorPathD}
                  fill="none"
                  stroke="#ff4500"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ filter: "drop-shadow(0 0 6px rgba(255,69,0,0.8))" }}
                />

                {/* Tactical HUD Anchor Terminal */}
                <circle cx={activeCoord.hudX} cy={activeCoord.hudY} r="4" fill="#ff4500" />
                <circle cx={activeCoord.hudX} cy={activeCoord.hudY} r="8" fill="none" stroke="#ff4500" strokeWidth="0.8" strokeDasharray="2 2" />
              </g>
            </svg>

            {/* ── 5 Interactive Texas Grillz Branches ── */}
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
                          ? "bg-[#ff4500] shadow-[0_0_8px_#ff4500]"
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
        </div>

        {/* ── Tactical HUD Data Visualization Overlay (No AI-Slop Box) ── */}
        <div
          data-testid="hud-data-visualization"
          className="relative z-30 w-full border-t border-[#ff4500]/30 bg-black/60 backdrop-blur-md p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-end justify-between gap-6"
        >
          {/* Tactical Left Stream: Identification & Ambiance */}
          <div className="border-l-2 border-[#ff4500] pl-4 sm:pl-6 max-w-2xl">
            <div className="flex items-center gap-3 font-plex-mono text-[10px] sm:text-xs text-[#ff4500] uppercase tracking-[0.25em] mb-1">
              <span>CIBLAGE HUD // NOEUD {String(activeIdx + 1).padStart(2, "0")}</span>
              <span className="text-white/20">•</span>
              <span className="text-white/50">{activeCoord.gps}</span>
            </div>

            <h3 className="font-clash text-2xl sm:text-4xl md:text-5xl font-black uppercase text-white tracking-tight leading-none">
              {activeBranch.name}
            </h3>

            <p className="mt-2 font-plex-mono text-xs sm:text-sm text-neutral-300 tracking-wide">
              <span className="text-[#ff4500] font-semibold">{"// AMBIANCE :"}</span> «{" "}
              {activeBranch.ambiance[locale] ?? activeBranch.ambiance.fr} »
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 font-plex-mono text-[11px] text-neutral-400">
              <div>
                <span className="text-[#ff4500] uppercase font-semibold">COUVERTURE : </span>
                <span>{activeBranch.zonesCovered.join(" • ")}</span>
              </div>
              <div>
                <span className="text-[#ff4500] uppercase font-semibold">SERVICE : </span>
                <span>11H00 – 00H00 (VEN/SAM : 02H00)</span>
              </div>
            </div>
          </div>

          {/* Tactical Right Stream: WhatsApp Action & Telemetry */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full md:w-auto">
            {orderHref ? (
              <a
                href={orderHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 font-plex-mono text-xs font-bold uppercase tracking-widest text-[#ff4500] hover:text-white border border-[#ff4500]/60 hover:border-[#ff4500] hover:bg-[#ff4500]/15 px-6 py-3 transition-colors duration-200 cursor-pointer shadow-[0_0_20px_rgba(255,69,0,0.2)]"
              >
                <span>Commander sur WhatsApp</span>
                <span aria-hidden="true" className="text-sm">→</span>
              </a>
            ) : (
              <p
                role="note"
                className="max-w-xs border border-[#ff4500]/60 px-5 py-3 font-satoshi text-sm leading-snug text-[#f4f4f0]"
              >
                {t.cart.demoWhatsapp}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Quick Selector Pills at bottom ── */}
      <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-2 max-w-3xl">
        {succursales.map((branch, idx) => {
          const isSelected = activeBranchId === branch.id;
          return (
            <button
              key={branch.id}
              type="button"
              onClick={() => handleSelectBranch(branch.id)}
              className={`font-plex-mono text-[11px] uppercase tracking-wider px-3.5 py-1.5 border transition-all cursor-pointer ${
                isSelected
                  ? "border-[#ff4500] text-[#ff4500] bg-[#ff4500]/15 shadow-[0_0_12px_rgba(255,69,0,0.3)] font-semibold"
                  : "border-white/10 text-neutral-400 hover:text-white hover:border-white/30"
              }`}
            >
              {String(idx + 1).padStart(2, "0")} • {branch.name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
