"use client";

import { useEffect, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";
import { menuItems } from "@/lib/data/menu";

const FRAME_COUNT = 45;
const frameUrl = (i: number) =>
  `/sequence-burger-alpha/burger_${String(i).padStart(3, "0")}.webp`;

const imagesToLoad = menuItems
  .filter((item) => item.image)
  .map((item) => item.image as string);

interface LoaderProps {
  framesReady?: boolean;
  onReady: () => void;
}

export function Loader({ framesReady = false, onReady }: LoaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { active, progress, total } = useProgress();
  const [framesLoaded, setFramesLoaded] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState(imagesToLoad.length === 0);
  const [visible, setVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const [forceReady, setForceReady] = useState(false);
  const hasTriggeredExit = useRef(false);

  const isFramesReady = framesReady || framesLoaded;
  const imagesReady = imagesToLoad.length === 0 || imagesLoaded;

  // ── 1. Track 45 WebP Frames Loading with Promise.all ──────────────
  useEffect(() => {
    if (framesReady) return;

    let cancelled = false;
    const promises = Array.from({ length: FRAME_COUNT }, (_, idx) => {
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.src = frameUrl(idx + 1);
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
    });

    Promise.all(promises).then(() => {
      if (!cancelled) setFramesLoaded(true);
    });

    return () => {
      cancelled = true;
    };
  }, [framesReady]);

  // ── 2. Track Menu Images Loading ─────────────────────────────────
  useEffect(() => {
    if (imagesToLoad.length === 0) return;

    let cancelled = false;
    let loadedCount = 0;
    imagesToLoad.forEach((src) => {
      const img = new Image();
      img.src = src;
      img.onload = () => {
        loadedCount++;
        if (loadedCount === imagesToLoad.length && !cancelled) {
          setImagesLoaded(true);
        }
      };
      img.onerror = () => {
        loadedCount++;
        if (loadedCount === imagesToLoad.length && !cancelled) {
          setImagesLoaded(true);
        }
      };
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // ── Safety Fallback: ensure loader never hangs if cache is instantaneous ──
  useEffect(() => {
    const timer = setTimeout(() => {
      setForceReady(true);
    }, 2200);
    return () => clearTimeout(timer);
  }, []);

  // ── 3. Combined Organic Progress ─────────────────────────────────
  const is3DReady = !active || total === 0 || progress >= 100;
  const isAllReady = (is3DReady && isFramesReady && imagesReady) || forceReady;

  const currentTotalProgress = isAllReady
    ? 100
    : Math.min(
        100,
        Math.round(
          ((progress || (is3DReady ? 100 : 50)) * 0.5) +
          ((isFramesReady ? 100 : 0) * 0.4) +
          (imagesReady ? 10 : 0)
        )
      );

  // ── 4. Seamless Exit Transition: native hardware-accelerated clip-path ─────
  useEffect(() => {
    if (isAllReady && !hasTriggeredExit.current) {
      hasTriggeredExit.current = true;

      // Prime the app immediately so the Hero is mounted and drawn beneath
      onReady();

      const exitTimer = setTimeout(() => {
        setIsExiting(true);
      }, 250);

      // Definitively unmount once transition concludes
      const unmountTimer = setTimeout(() => {
        setVisible(false);
      }, 1400);

      return () => {
        clearTimeout(exitTimer);
        clearTimeout(unmountTimer);
      };
    }
  }, [isAllReady, onReady]);

  // Lock body scroll while loader is visible and not exiting
  useEffect(() => {
    if (visible && !isExiting) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [visible, isExiting]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      data-testid="seamless-loader"
      onTransitionEnd={() => setVisible(false)}
      className={`loader-container fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0a0a09] text-[#f4f4f0] will-change-[clip-path] ${
        isExiting ? "pointer-events-none" : ""
      }`}
      style={{
        clipPath: isExiting ? "inset(0 0 100% 0)" : "inset(0 0 0% 0)",
        WebkitClipPath: isExiting ? "inset(0 0 100% 0)" : "inset(0 0 0% 0)",
        transition:
          "clip-path 1.0s cubic-bezier(0.77, 0, 0.175, 1), -webkit-clip-path 1.0s cubic-bezier(0.77, 0, 0.175, 1)",
      }}
    >
      {/* ── Exact Hero Title Alignment (Seamless Transition Target) ── */}
      <div className="pointer-events-none select-none z-10 flex flex-col items-center text-center px-4">
        <span className="font-plex-mono text-[10px] sm:text-xs md:text-sm tracking-[0.3em] uppercase text-[#ff4500] mb-2 sm:mb-4 flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-[#ff4500] animate-pulse shadow-[0_0_8px_#ff4500]" />
          Quand la viande rencontre le vrai goût !
        </span>
        <h1
          className="font-clash pointer-events-none select-none whitespace-nowrap font-semibold uppercase tracking-tighter"
          style={{
            fontSize: "clamp(3rem, 14vw, 18rem)",
            lineHeight: 0.85,
            color: "#f4f4f0",
          }}
        >
          TEXAS GRILLZ
        </h1>
      </div>

      {/* ── Minimalist Incandescent Progress Bar ── */}
      <div className="mt-8 flex flex-col items-center gap-2 z-10">
        <div className="h-[2px] w-48 sm:w-64 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#ff4500] via-[#ff5e1a] to-[#ffa500] transition-all duration-300 ease-out shadow-[0_0_10px_#ff4500]"
            style={{ width: `${Math.max(12, currentTotalProgress)}%` }}
          />
        </div>
        <div className="flex items-center gap-3 font-plex-mono text-[10px] tracking-[0.25em] text-neutral-400 uppercase mt-1">
          <span className="text-[#ff4500] font-bold">
            {currentTotalProgress}%
          </span>
          <span>{"// ALLUMAGE DU FOYER"}</span>
        </div>
      </div>
    </div>
  );
}
