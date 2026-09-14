"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial, type Group } from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MenuHorizontal } from "@/components/sections/MenuHorizontal";

gsap.registerPlugin(ScrollTrigger);

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const FRAME_COUNT = 45;
const frameUrl = (i: number) =>
  `/sequence-burger-alpha/burger_${String(i).padStart(3, "0")}.webp`;

// Scroll phases (fraction of master ScrollTrigger progress 0–1)
const PHASE_A_END = 0.15; // 3D fade-out + title exit
const PHASE_B_END = 0.80; // 2D frame scrub
// Phase C = 0.80–1.0  : 2D frozen + annotation reveals

// Preload the burger GLB
useGLTF.preload("/models/texas-monster-burger.glb");

// Ingredient annotations that appear in the negative space during Phase C
const ANNOTATIONS = [
  { text: "Double steak haché 180 g", x: "8%", y: "30%" },
  { text: "Cheddar affiné fondant", x: "78%", y: "22%" },
  { text: "Bacon fumé croustillant", x: "10%", y: "68%" },
];

// ---------------------------------------------------------------------------
// HeroBurger3D — idle rotation, scroll-driven opacity via imperative ref
// ---------------------------------------------------------------------------
interface HeroBurger3DProps {
  visibleRef: React.RefObject<boolean>;
  opacityRef: React.RefObject<number>;
}

function HeroBurger3D({ visibleRef, opacityRef }: HeroBurger3DProps) {
  const { scene } = useGLTF("/models/texas-monster-burger.glb");
  const groupRef = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    group.scale?.setScalar(2.5);
    group.position?.set(0, -0.3, 0);

    if (typeof group.traverse === "function") {
      group.traverse((child) => {
        if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
          child.material.transparent = true;
        }
      });
    }

    invalidate();
  }, [invalidate]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    // Hide the group entirely when invisible to skip GPU draw calls
    const shouldBeVisible = visibleRef.current ?? true;
    if (group.visible !== shouldBeVisible) {
      group.visible = shouldBeVisible;
    }

    if (!shouldBeVisible) {
      invalidate();
      return;
    }

    // Sync opacity from the imperative ref driven by ScrollTrigger
    const targetOpacity = opacityRef.current ?? 1;
    if (typeof group.traverse === "function") {
      group.traverse((child) => {
        if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
          child.material.opacity = targetOpacity;
        }
      });
    }

    // Idle rotation only when visible
    if (group.rotation) {
      group.rotation.y += delta * 0.1;
    }

    invalidate();
  });

  return <primitive ref={groupRef} object={scene} />;
}

// ---------------------------------------------------------------------------
// Home — Act 1 + Act 2 unified scroll sequence
// ---------------------------------------------------------------------------
export default function Home() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const canvas3DRef = useRef<HTMLDivElement>(null);
  const canvas2DRef = useRef<HTMLDivElement>(null);
  const annotationsRef = useRef<(HTMLDivElement | null)[]>([]);

  // Imperative refs for the 3D layer — avoids re-renders on every scroll tick
  const burger3DVisibleRef = useRef(true);
  const burger3DOpacityRef = useRef(1);

  const [framesReady, setFramesReady] = useState(false);
  const imagesRef = useRef<HTMLImageElement[]>([]);

  // ── Preload all 45 WebP frames ────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    let loaded = 0;
    const imgs: HTMLImageElement[] = [];

    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image();
      img.src = frameUrl(i);
      img.onload = () => {
        loaded++;
        if (loaded === FRAME_COUNT && !cancelled) setFramesReady(true);
      };
      imgs.push(img);
    }
    imagesRef.current = imgs;

    return () => { cancelled = true; };
  }, []);

  // ── Draw a specific frame on the 2D canvas ───────────────────
  const drawFrame = useCallback((frame: number) => {
    const cv = canvasRef.current;
    const img = imagesRef.current[frame];
    if (!cv || !img || !img.complete) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    if (cv.width !== img.naturalWidth) cv.width = img.naturalWidth;
    if (cv.height !== img.naturalHeight) cv.height = img.naturalHeight;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(img, 0, 0);
  }, []);

  // ── Master ScrollTrigger ──────────────────────────────────────
  useGSAP(() => {
    if (!sectionRef.current || !framesReady) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top top",
        end: "+=350%",
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => {
          const p = self.progress;

          // ── Phase A: 3D fade-out + title exit (0 → 0.15) ──────
          if (p <= PHASE_A_END) {
            const local = p / PHASE_A_END; // 0→1

            // Title: fade + translate up
            if (titleRef.current) {
              titleRef.current.style.opacity = String(1 - local);
              titleRef.current.style.transform = `translateY(${-60 * local}px)`;
            }

            // 3D burger: stays visible, opacity fades
            burger3DOpacityRef.current = 1 - local;
            burger3DVisibleRef.current = local < 1;

            // 2D canvas: hidden
            if (canvas2DRef.current) canvas2DRef.current.style.opacity = "0";

            // Annotations: hidden
            for (const el of annotationsRef.current) {
              if (el) el.style.opacity = "0";
            }
            return;
          }

          // ── Phase B: 2D frame scrub (0.15 → 0.80) ────────────
          // 3D fully hidden
          burger3DOpacityRef.current = 0;
          burger3DVisibleRef.current = false;
          if (titleRef.current) {
            titleRef.current.style.opacity = "0";
          }

          if (p <= PHASE_B_END) {
            const local = (p - PHASE_A_END) / (PHASE_B_END - PHASE_A_END);

            // 2D canvas: fully visible, scrub frames
            if (canvas2DRef.current) canvas2DRef.current.style.opacity = "1";
            const frame = Math.min(
              FRAME_COUNT - 1,
              Math.round(local * (FRAME_COUNT - 1))
            );
            drawFrame(frame);

            // Annotations: hidden
            for (const el of annotationsRef.current) {
              if (el) el.style.opacity = "0";
            }
            return;
          }

          // ── Phase C: frozen final frame + annotations (0.80 → 1.0)
          if (canvas2DRef.current) canvas2DRef.current.style.opacity = "1";
          drawFrame(FRAME_COUNT - 1);

          const localC = (p - PHASE_B_END) / (1 - PHASE_B_END);
          annotationsRef.current.forEach((el, i) => {
            if (!el) return;
            // Stagger each annotation's appearance
            const stagger = i * 0.25;
            const annotLocal = Math.max(0, Math.min(1, (localC - stagger) / 0.4));
            el.style.opacity = String(annotLocal);
            el.style.transform = `translateY(${12 * (1 - annotLocal)}px)`;
          });
        },
      },
    });

    // Draw frame 0 immediately so the canvas isn't blank
    drawFrame(0);

    return () => { tl.kill(); };
  }, { dependencies: [framesReady, drawFrame], scope: sectionRef });

  return (
    <main className="relative w-full" style={{ background: "#0a0a09" }}>
      <section
        ref={sectionRef}
        aria-label="Hero"
        className="relative flex h-screen w-full items-center justify-center overflow-hidden"
        style={{ background: "#0a0a09" }}
      >
        {/* ── H1 title (z-0) ──────────────────────────────────────── */}
        <h1
          ref={titleRef}
          className="font-clash pointer-events-none select-none whitespace-nowrap font-semibold uppercase tracking-tighter"
          style={{
            fontSize: "clamp(3rem, 14vw, 18rem)",
            lineHeight: 0.85,
            color: "#f4f4f0",
            zIndex: 0,
          }}
        >
          TEXAS GRILLZ
        </h1>

        {/* ── 2D exploded-burger canvas (z-5, initially transparent) ─ */}
        <div
          ref={canvas2DRef}
          data-testid="sequence-2d"
          className="pointer-events-none absolute inset-0"
          style={{ zIndex: 5, opacity: 0 }}
        >
          <canvas
            ref={canvasRef}
            aria-label="Burger éclaté, ingrédients séparés"
            className="h-full w-full object-contain"
          />
        </div>

        {/* ── 3D burger canvas (z-10) ────────────────────────────── */}
        <div
          ref={canvas3DRef}
          aria-hidden="true"
          data-testid="r3f-canvas-wrapper"
          className="pointer-events-none absolute inset-0"
          style={{ zIndex: 10 }}
        >
          <Canvas
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            camera={{ position: [0, 0, 7], fov: 45 }}
            frameloop="demand"
          >
            <ambientLight intensity={0.85} color="#fff4e0" />
            <directionalLight position={[-3, 2, 5]} intensity={1.8} color="#ff4500" />
            <directionalLight position={[2, 0, 4]} intensity={2.4} color="#fff4e0" />
            <Suspense fallback={null}>
              <HeroBurger3D
                visibleRef={burger3DVisibleRef}
                opacityRef={burger3DOpacityRef}
              />
            </Suspense>
          </Canvas>
        </div>

        {/* ── Annotations (z-15, Phase C reveals) ───────────────── */}
        {ANNOTATIONS.map((ann, i) => (
          <div
            key={ann.text}
            ref={(el) => { annotationsRef.current[i] = el; }}
            data-testid="annotation"
            className="font-plex-mono pointer-events-none absolute text-xs tracking-widest uppercase sm:text-sm"
            style={{
              left: ann.x,
              top: ann.y,
              color: "#f4f4f0",
              opacity: 0,
              zIndex: 15,
            }}
          >
            {ann.text}
          </div>
        ))}
      </section>

      {/* ── Act 3: Anti-Card Horizontal Menu ───────────────────────── */}
      <MenuHorizontal />
    </main>
  );
}
