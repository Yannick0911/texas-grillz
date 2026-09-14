"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial, MathUtils, type Group } from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { getMenuItemById } from "@/lib/data/menu";
import { useCart } from "@/lib/cart/CartContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

useGLTF.preload("/models/texas-monster-burger.glb");

interface BurgerClimaxModelProps {
  dropProgressRef: React.RefObject<number>;
  mouseRef: React.RefObject<{ x: number; y: number }>;
}

function BurgerClimaxModel({ dropProgressRef, mouseRef }: BurgerClimaxModelProps) {
  const { scene } = useGLTF("/models/texas-monster-burger.glb");
  const groupRef = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    group.scale?.setScalar(3.8);
    group.position?.set(0, 6, 0); // Start high for heavy drop

    if (typeof group.traverse === "function") {
      group.traverse((child) => {
        if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
          child.material.transparent = true;
          child.material.roughness = 0.4;
        }
      });
    }

    if (typeof invalidate === "function") {
      invalidate();
    }
  }, [invalidate]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    // Drop progress (0 = high at y=6, 1 = settled at y=-0.4)
    const p = dropProgressRef.current ?? 0;

    // Heavy fall + bounce simulation based on scroll progress p (0 -> 1)
    let targetY = 6 - p * 6.4;
    if (p > 0.65) {
      const bouncePhase = (p - 0.65) / 0.35; // 0 to 1
      const bounceDamp = Math.sin(bouncePhase * Math.PI * 3) * (1 - bouncePhase) * 0.4;
      targetY += bounceDamp;
    }

    if (group.position) {
      group.position.y = MathUtils.lerp(group.position.y, targetY, 0.15);
    }

    // Mouse tracking tilt + idle spin
    const mx = mouseRef.current?.x ?? 0;
    const my = mouseRef.current?.y ?? 0;

    const baseRotationY = (1 - p) * Math.PI * 2; // spin during fall
    if (group.rotation) {
      group.rotation.y = MathUtils.lerp(
        group.rotation.y,
        baseRotationY + mx * 0.45 + delta * 0.05,
        0.08
      );
      group.rotation.x = MathUtils.lerp(group.rotation.x, -my * 0.35, 0.08);
    }

    if (typeof invalidate === "function") {
      invalidate();
    }
  });

  return <primitive ref={groupRef} object={scene} />;
}

interface ClimaxBurger3DProps {
  isAppReady?: boolean;
}

export function ClimaxBurger3D({ isAppReady = true }: ClimaxBurger3DProps) {
  const { locale } = useLanguage();
  const { addItem } = useCart();
  const sectionRef = useRef<HTMLDivElement>(null);
  const clipWrapperRef = useRef<HTMLDivElement>(null);
  const textContentRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const dropProgressRef = useRef(0);
  const [isAdded, setIsAdded] = useState(false);

  const burgerItem = getMenuItemById("texas-monster-burger");

  const handleAddToCart = () => {
    if (!burgerItem) return;
    addItem(burgerItem.id);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    mouseRef.current = { x, y };
  };

  useGSAP(
    () => {
      if (!isAppReady || !sectionRef.current || !clipWrapperRef.current) return;

      // ── 1. Circular Clip-path transition (linked to entry scroll: top bottom -> top top) ──
      const clipTrigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top bottom",
        end: "top top",
        scrub: 3.5,
        refreshPriority: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const radius = self.progress * 150;
          if (clipWrapperRef.current) {
            const val = `circle(${radius}% at 50% 50%)`;
            clipWrapperRef.current.style.clipPath = val;
            clipWrapperRef.current.style.setProperty("-webkit-clip-path", val);
          }
        },
      });

      // ── 2. Early Drop Animation Trigger (starts as soon as section reaches top 80%) ──
      const dropTrigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 80%",
        end: () => `+=${window.innerHeight * 0.8 + window.innerHeight * 1.4}`,
        scrub: 3.5,
        refreshPriority: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          dropProgressRef.current = self.progress;
        },
      });

      // ── 3. Master Pinned Climax Timeline (Lock position + typography reveal) ──
      const pinTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=180%",
          pin: true,
          pinSpacing: true,
          scrub: 3.5,
          refreshPriority: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;

            // Ensure clipPath remains fully open while pinned
            if (
              clipWrapperRef.current &&
              clipWrapperRef.current.style.clipPath !== "circle(150% at 50% 50%)"
            ) {
              clipWrapperRef.current.style.clipPath = "circle(150% at 50% 50%)";
              clipWrapperRef.current.style.setProperty(
                "-webkit-clip-path",
                "circle(150% at 50% 50%)"
              );
            }

            // Fast, punchy text content reveal (0.10 -> 0.65)
            if (textContentRef.current) {
              const textP = Math.max(0, Math.min(1, (p - 0.1) / 0.55));
              textContentRef.current.style.opacity = String(textP);
              textContentRef.current.style.transform = `translateY(${25 * (1 - textP)}px)`;
            }
          },
        },
      });

      return () => {
        clipTrigger.kill();
        dropTrigger.kill();
        pinTl.kill();
      };
    },
    { scope: sectionRef, dependencies: [isAppReady] }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Climax Burger 3D"
      onPointerMove={handlePointerMove}
      className="relative h-screen w-full overflow-hidden select-none -mt-[15vh]"
      style={{ background: "#0a0a09" }}
    >
      {/* ── Circular Clip-path Transition Wrapper ───────────────── */}
      <div
        ref={clipWrapperRef}
        data-testid="climax-clip-wrapper"
        className="relative flex h-full w-full items-center justify-center overflow-hidden will-change-[clip-path]"
        style={{
          clipPath: "circle(0% at 50% 50%)",
          WebkitClipPath: "circle(0% at 50% 50%)",
          background: "radial-gradient(ellipse at center, #1a1512 0%, #0a0a09 75%)",
        }}
      >
        {/* Giant Watermark Background */}
        <span
          aria-hidden="true"
          className="font-clash pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[26vw] font-bold text-white/[0.03] select-none leading-none z-0 whitespace-nowrap"
        >
          MONSTER
        </span>

        {/* ── 3D Canvas Layer ─────────────────────────────────────── */}
        <div
          data-testid="climax-3d-canvas-wrapper"
          className="pointer-events-none absolute inset-0 z-10"
        >
          <Canvas
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            camera={{ position: [0, 0, 8.2], fov: 45 }}
            frameloop="demand"
          >
            <ambientLight intensity={1.1} color="#fff4e0" />
            <directionalLight position={[-4, 4, 6]} intensity={2.2} color="#ff4500" />
            <directionalLight position={[4, -2, 4]} intensity={2.5} color="#fff4e0" />
            <directionalLight position={[0, 6, -3]} intensity={1.5} color="#ffa500" />
            <Suspense fallback={null}>
              <BurgerClimaxModel
                dropProgressRef={dropProgressRef}
                mouseRef={mouseRef}
              />
            </Suspense>
          </Canvas>
        </div>

        {/* ── Text Content Overlay (z-20) ─────────────────────────── */}
        <div
          ref={textContentRef}
          data-testid="climax-text-content"
          className="pointer-events-auto relative z-20 flex flex-col items-center text-center px-6 max-w-4xl will-change-[transform,opacity]"
          style={{ opacity: 0 }}
        >
          <div className="inline-flex items-center gap-2 font-plex-mono text-xs uppercase tracking-[0.3em] text-[#ff5e1a] mb-4">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff5e1a] animate-ping" />
            ACTE 4 — LE CLIMAX
          </div>

          <h2
            className="font-clash text-5xl sm:text-7xl md:text-9xl font-semibold uppercase leading-[0.88] tracking-tighter"
            style={{ color: "#f4f4f0" }}
          >
            TEXAS MONSTER
          </h2>

          <p className="font-satoshi text-sm sm:text-base md:text-xl text-[#f4f4f0]/70 max-w-xl mt-6 leading-relaxed">
            {burgerItem?.description[locale] ??
              "Double steak de bœuf braisé 180g, cheddar fondu coulant, bacon croustillant, sauce fumée maison."}
          </p>

          <div className="font-plex-mono text-3xl sm:text-5xl text-[#f4f4f0] tracking-wider mt-6 font-bold">
            6 500 FCFA
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            aria-label="Commander le Texas Monster Burger"
            className="mt-10 group relative inline-flex items-center gap-4 font-plex-mono text-sm sm:text-base font-bold uppercase tracking-[0.25em] transition-all duration-300 py-5 px-10 sm:py-6 sm:px-14 rounded-full border-2 border-white/30 hover:border-[#ff5e1a] bg-black/50 hover:bg-[#ff5e1a]/15 backdrop-blur-md cursor-pointer"
            style={{
              color: isAdded ? "#ff5e1a" : "#f4f4f0",
              borderColor: isAdded ? "#ff5e1a" : undefined,
            }}
          >
            <span>{isAdded ? "COMMANDÉ AU PANIER ✓" : "COMMANDER LE HIT 3D"}</span>
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </button>
        </div>

        {/* ── Subtitle Indicator ─────────────────────────────────── */}
        <div className="pointer-events-none absolute bottom-8 left-8 right-8 z-30 flex items-center justify-between sm:left-16 sm:right-16">
          <span className="font-plex-mono text-xs tracking-widest text-[#f4f4f0]/40 uppercase">
            3D INTERACTIVE EXPERIENCE
          </span>
          <span className="font-plex-mono text-xs tracking-widest text-[#f4f4f0]/40 uppercase">
            MOVE MOUSE TO TILT
          </span>
        </div>
      </div>
    </section>
  );
}
