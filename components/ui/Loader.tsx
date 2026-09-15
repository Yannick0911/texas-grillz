"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useProgress } from "@react-three/drei";
import gsap from "gsap";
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
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);

  const { active, progress: rawThreeProgress, total } = useProgress();
  const [framesLoaded, setFramesLoaded] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState(imagesToLoad.length === 0);
  const [visible, setVisible] = useState(true);
  const [forceReady, setForceReady] = useState(false);

  // Stabilize onReady ref to prevent closures from recreating effects
  const onReadyRef = useRef(onReady);
  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  // GSAP-interpolated progress tracker (10 -> 100)
  const progressTweenRef = useRef({ value: 10 });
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

  // ── Safety Fallback: ensure loader never hangs indefinitely ─────────
  useEffect(() => {
    const timer = setTimeout(() => {
      setForceReady(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // ── 3. Smooth GSAP Progress Interpolation ────────────────────────
  const is3DReady = !active || total === 0 || (rawThreeProgress != null && rawThreeProgress >= 100);
  const isAllReady = (is3DReady && isFramesReady && imagesReady) || forceReady;

  const targetProgress = isAllReady
    ? 100
    : Math.min(
        99,
        Math.round(
          ((rawThreeProgress || (is3DReady ? 100 : 40)) * 0.4) +
          ((isFramesReady ? 100 : 20) * 0.4) +
          (imagesReady ? 20 : 0)
        )
      );

  // Exit trigger function (starts after 0.5s freeze at 100%)
  const triggerExitSequence = useCallback(() => {
    if (hasTriggeredExit.current) return;
    hasTriggeredExit.current = true;

    // Force visual 100%
    if (progressBarRef.current) {
      progressBarRef.current.style.width = "100%";
    }
    if (progressTextRef.current) {
      progressTextRef.current.textContent = "100%";
    }

    // 0.5s freeze at 100% to let the user register completion & intense glitch
    const freezeTimer = setTimeout(() => {
      if (!containerRef.current) {
        document.body.style.overflow = "";
        setVisible(false);
        onReadyRef.current();
        return;
      }

      containerRef.current.style.pointerEvents = "none";

      const exitTl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = "";
          setVisible(false);
          // IMPÉRATIF : onReady() est appelé dans onComplete pour démonter le loader
          onReadyRef.current();
        },
      });

      const clipProxy = { cut: 0 };

      exitTl.to(
        clipProxy,
        {
          cut: 100,
          duration: 1.0,
          ease: "power4.inOut",
          onUpdate: () => {
            if (containerRef.current) {
              const val = `inset(0 0 ${clipProxy.cut}% 0)`;
              containerRef.current.style.clipPath = val;
              containerRef.current.style.setProperty("-webkit-clip-path", val);
            }
          },
        },
        0
      );

      exitTl.to(
        containerRef.current,
        {
          opacity: 0,
          duration: 1.0,
          ease: "power4.inOut",
        },
        0
      );
    }, 500);

    return () => clearTimeout(freezeTimer);
  }, []);

  // Update progress bar & text with smooth GSAP tween
  useEffect(() => {
    gsap.to(progressTweenRef.current, {
      value: targetProgress,
      duration: 0.7,
      ease: "power2.out",
      overwrite: "auto",
      onUpdate: () => {
        const currentVal = Math.round(progressTweenRef.current.value);
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${Math.max(10, currentVal)}%`;
        }
        if (progressTextRef.current) {
          progressTextRef.current.textContent = `${currentVal}%`;
        }
        // Robust trigger condition as soon as displayed progress hits 100
        if (currentVal >= 100) {
          triggerExitSequence();
        }
      },
      onComplete: () => {
        if (targetProgress >= 100) {
          triggerExitSequence();
        }
      },
    });
  }, [targetProgress, triggerExitSequence]);

  // Robust trigger check if targetProgress hits 100
  useEffect(() => {
    if (Math.round(targetProgress) >= 100) {
      triggerExitSequence();
    }
  }, [targetProgress, triggerExitSequence]);

  // Lock body scroll while loader is visible
  useEffect(() => {
    if (visible) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      data-testid="seamless-loader"
      className="loader-container fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0a0a09] text-[#f4f4f0] will-change-[clip-path,opacity]"
      style={{
        clipPath: "inset(0 0 0% 0)",
        WebkitClipPath: "inset(0 0 0% 0)",
      }}
    >
      {/* ── Exact Hero Title Alignment with Cyber-Grill Glitch Effect (AI slop dot PURGED) ── */}
      <div className="pointer-events-none select-none z-10 flex flex-col items-center text-center px-4">
        <span className="font-plex-mono text-[10px] sm:text-xs md:text-sm tracking-[0.3em] uppercase text-[#ff4500] mb-2 sm:mb-4">
          Quand la viande rencontre le vrai goût !
        </span>
        <h1
          data-text="TEXAS GRILLZ"
          className="glitch-text font-clash pointer-events-none select-none whitespace-nowrap font-semibold uppercase tracking-tighter"
          style={{
            fontSize: "clamp(3rem, 14vw, 18rem)",
            lineHeight: 0.85,
            color: "#f4f4f0",
          }}
        >
          TEXAS GRILLZ
        </h1>
      </div>

      {/* ── Fluid Incandescent Progress Bar with GSAP interpolation ── */}
      <div className="mt-8 flex flex-col items-center gap-2 z-10">
        <div className="h-[2px] w-48 sm:w-64 overflow-hidden rounded-full bg-white/10">
          <div
            ref={progressBarRef}
            className="h-full bg-gradient-to-r from-[#ff4500] via-[#ff5e1a] to-[#ffa500] shadow-[0_0_10px_#ff4500] will-change-[width]"
            style={{ width: "10%" }}
          />
        </div>
        <div className="flex items-center gap-3 font-plex-mono text-[10px] tracking-[0.25em] text-neutral-400 uppercase mt-1">
          <span ref={progressTextRef} className="text-[#ff4500] font-bold">
            10%
          </span>
          <span>{"// ALLUMAGE DU FOYER"}</span>
        </div>
      </div>
    </div>
  );
}
