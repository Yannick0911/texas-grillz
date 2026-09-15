"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial, MathUtils, type Group } from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useCart } from "@/lib/cart/CartContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// Preload all 3 best-seller models upfront so switching is zero-latency
useGLTF.preload("/models/texas-monster-burger.glb");
useGLTF.preload("/models/poulet-braise.glb");
useGLTF.preload("/models/smokey-bbq-ribs.glb");

export interface BestSellerItem {
  id: string;
  name: { fr: string; en: string };
  badge: string;
  description: { fr: string; en: string };
  price: string;
  modelPath: string;
  scale: number;
  initialY: number;
}

export const BEST_SELLERS: BestSellerItem[] = [
  {
    id: "texas-monster-burger",
    name: {
      fr: "Burger Crunch Double Steak",
      en: "Crunch Double Patty Burger",
    },
    badge: "01 // CRUNCH SIGNATURE",
    description: {
      fr: "Double steak Black Angus 180g grillé sur flamme vive, double cheddar affiné coulant, bacon fumé croustillant au bois de hêtre et sauce secrète Texas Smoke.",
      en: "Double flame-grilled 180g Black Angus patty, aged melting cheddar, beechwood-smoked crispy bacon and Texas Smoke secret sauce.",
    },
    price: "6 500 FCFA",
    modelPath: "/models/texas-monster-burger.glb",
    scale: 2.2,
    initialY: -0.4,
  },
  {
    id: "poulet-bbq-texan",
    name: {
      fr: "Poulet Braisé BBQ Texan",
      en: "Texas BBQ Braised Chicken",
    },
    badge: "02 // MARINADE 24H",
    description: {
      fr: "Demi-poulet fermier mariné 24h au piment doux et ail des bois, laqué à la flamme au miel épicé. Peau caramélisée et chair ultra-fondante.",
      en: "Half farm chicken marinated 24h with sweet pepper and wild garlic, fire-glazed with spiced honey. Crispy skin and tender juicy meat.",
    },
    price: "4 500 FCFA",
    modelPath: "/models/poulet-braise.glb",
    scale: 2.0,
    initialY: -0.3,
  },
  {
    id: "smokey-bbq-ribs",
    name: {
      fr: "Ribs Fumés BBQ",
      en: "Smokey BBQ Ribs",
    },
    badge: "03 // SLOW & LOW 6H",
    description: {
      fr: "Travers de porc cuits à basse température au bois de hêtre, caramélisés à la sauce barbecue miel-piment. Fondant absolu.",
      en: "Beechwood slow-smoked pork ribs, caramelized with sweet-chili barbecue glaze. Tender fall-off-the-bone texture.",
    },
    price: "7 500 FCFA",
    modelPath: "/models/smokey-bbq-ribs.glb",
    scale: 3.4,
    initialY: -0.25,
  },
];

interface SwitcherModelInstanceProps {
  modelPath: string;
  scale: number;
}

function SwitcherModelInstance({
  modelPath,
  scale,
}: SwitcherModelInstanceProps) {
  const { scene } = useGLTF(modelPath);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (typeof scene.traverse === "function") {
      scene.traverse((child) => {
        if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
          child.material.transparent = true;
          child.material.roughness = 0.38;
        }
      });
    }
    if (typeof invalidate === "function") invalidate();
  }, [scene, invalidate]);

  return <primitive object={scene} scale={scale} dispose={null} />;
}

interface SwitcherCanvasSceneProps {
  mouseRef: React.RefObject<{ x: number; y: number }>;
  groupRefs: React.RefObject<Group | null>[];
}

function SwitcherCanvasScene({ mouseRef, groupRefs }: SwitcherCanvasSceneProps) {
  const invalidate = useThree((s) => s.invalidate);

  useFrame((_, delta) => {
    const mx = mouseRef.current?.x ?? 0;
    const my = mouseRef.current?.y ?? 0;

    // Apply interactive mouse tracking tilt + idle spin on each mounted model
    groupRefs.forEach((ref) => {
      const g = ref.current;
      if (!g) return;

      // Tilts only if close to center
      const isVisible = Math.abs(g.position.x) < 8;
      if (isVisible && g.rotation) {
        g.rotation.y = MathUtils.lerp(
          g.rotation.y,
          g.rotation.y + mx * 0.1 + delta * 0.05,
          0.06
        );
        g.rotation.x = MathUtils.lerp(g.rotation.x, -my * 0.25, 0.06);
      }
    });

    if (typeof invalidate === "function") invalidate();
  });

  return (
    <>
      <ambientLight intensity={1.2} color="#fff4e0" />
      <directionalLight position={[-4, 4, 6]} intensity={2.4} color="#ff4500" />
      <directionalLight position={[4, -2, 4]} intensity={2.5} color="#fff4e0" />
      <directionalLight position={[0, 6, -3]} intensity={1.5} color="#ffa500" />

      {BEST_SELLERS.map((item, index) => (
        <group
          key={item.id}
          // Only model 0 is placed at x: 0; models 1 & 2 are placed at x: 25 offscreen
          position={[index === 0 ? 0 : 25, item.initialY, 0]}
          ref={groupRefs[index]}
        >
          <SwitcherModelInstance
            modelPath={item.modelPath}
            scale={item.scale}
          />
        </group>
      ))}
    </>
  );
}

interface ClimaxBurger3DProps {
  isAppReady?: boolean;
}

export function ClimaxBurger3D({ isAppReady = true }: ClimaxBurger3DProps) {
  const { locale } = useLanguage();
  const { addItem } = useCart();

  const sectionRef = useRef<HTMLDivElement>(null);
  const clipWrapperRef = useRef<HTMLDivElement>(null);
  const bottomContentRef = useRef<HTMLDivElement>(null);
  const bgTitleRef = useRef<HTMLHeadingElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  const model0Ref = useRef<Group>(null);
  const model1Ref = useRef<Group>(null);
  const model2Ref = useRef<Group>(null);
  const groupRefs = [model0Ref, model1Ref, model2Ref];

  const activeItemIndexRef = useRef(0);
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const [isAdded, setIsAdded] = useState(false);

  const currentItem = BEST_SELLERS[activeItemIndex] ?? BEST_SELLERS[0];

  const handleAddToCart = () => {
    addItem(currentItem.id);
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

      // ── 1. Circular Clip-path transition (Early start top 85% to top top) ──
      const clipTrigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 85%",
        end: "top top",
        scrub: 2.5,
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

      // ── 2. Master 3D Eject Switcher Timeline (Pinned scroll) ──
      const pinTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=240%",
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

            // Sync active item index state
            const targetIdx = p < 0.38 ? 0 : p < 0.72 ? 1 : 2;
            if (activeItemIndexRef.current !== targetIdx) {
              activeItemIndexRef.current = targetIdx;
              setActiveItemIndex(targetIdx);
              if (bottomContentRef.current) {
                gsap.fromTo(
                  bottomContentRef.current,
                  { y: 15, opacity: 0.3 },
                  { y: 0, opacity: 1, duration: 0.35, ease: "power4.out" }
                );
              }
              if (bgTitleRef.current) {
                gsap.fromTo(
                  bgTitleRef.current,
                  { scale: 0.95, opacity: 0 },
                  { scale: 1, opacity: 1, duration: 0.4, ease: "power3.out" }
                );
              }
            }

            // Entry reveal on bottom content (0 -> 0.2)
            if (bottomContentRef.current && p <= 0.25) {
              const textP = Math.min(1, p / 0.2);
              bottomContentRef.current.style.opacity = String(textP);
              bottomContentRef.current.style.transform = `translate3d(0, ${15 * (1 - textP)}px, 0)`;
            }
          },
        },
      });

      // ── 3. Rigorous 3D Ejection Switcher Logic (x: 0 -> -25 & x: 25 -> 0) ──
      const g0 = model0Ref.current;
      const g1 = model1Ref.current;
      const g2 = model2Ref.current;

      let hasDropped = false;
      let dropTrigger: ScrollTrigger | null = null;

      if (g0 && g1 && g2) {
        // Initial setup: model 0 at x: 0 (y: 5 awaiting vertical drop bounce); models 1 & 2 at x: 25
        gsap.set(g0.position, { x: 0, y: 5 });
        gsap.set(g1.position, { x: 25, y: -0.3 });
        gsap.set(g2.position, { x: 25, y: -0.25 });

        dropTrigger = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          onEnter: () => {
            if (!hasDropped && g0) {
              hasDropped = true;
              gsap.fromTo(
                g0.position,
                { y: 5 },
                {
                  y: -0.4,
                  duration: 1.2,
                  ease: "bounce.out",
                  force3D: true,
                  overwrite: "auto",
                }
              );
            }
          },
        });

        // Phase 1 -> 2: Model 0 ejects to x: -25, Model 1 arrives from x: 25 to 0
        pinTl
          .to(
            g0.position,
            {
              x: -25,
              ease: "power4.in",
              duration: 0.25,
            },
            0.35
          )
          .fromTo(
            g1.position,
            { x: 25 },
            {
              x: 0,
              ease: "power4.out",
              duration: 0.25,
            },
            0.45
          );

        // Phase 2 -> 3: Model 1 ejects to x: -25, Model 2 arrives from x: 25 to 0
        pinTl
          .to(
            g1.position,
            {
              x: -25,
              ease: "power4.in",
              duration: 0.25,
            },
            0.70
          )
          .fromTo(
            g2.position,
            { x: 25 },
            {
              x: 0,
              ease: "power4.out",
              duration: 0.25,
            },
            0.80
          );
      }

      return () => {
        clipTrigger.kill();
        pinTl.kill();
        if (dropTrigger) dropTrigger.kill();
      };
    },
    { scope: sectionRef, dependencies: [isAppReady] }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Climax Burger 3D"
      onPointerMove={handlePointerMove}
      className="relative h-screen w-full overflow-hidden select-none -mt-[12vh]"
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
        {/* Accessible section heading (screen-readers) */}
        <h2 className="sr-only">TEXAS MONSTER</h2>

        {/* Giant Watermark Background (z-0) */}
        <span
          aria-hidden="true"
          className="font-clash pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[26vw] font-bold text-white/[0.03] select-none leading-none z-0 whitespace-nowrap"
        >
          MONSTER
        </span>

        {/* ── Background Dish Name BEHIND 3D Canvas (z-5) ───────────── */}
        <div
          ref={bgTitleRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[20%] flex flex-col items-center text-center z-5 select-none px-4"
        >
          <span className="font-plex-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#ff4500] mb-2 font-semibold">
            {currentItem.badge}
          </span>
          <h2
            className="font-clash text-5xl sm:text-7xl md:text-9xl font-black uppercase leading-[0.85] tracking-tighter text-white/[0.08] whitespace-nowrap"
          >
            {currentItem.name[locale]}
          </h2>
        </div>

        {/* ── 3D Canvas Layer with Preloaded Switcher (z-20) ───────── */}
        <div
          data-testid="climax-3d-canvas-wrapper"
          className="pointer-events-none absolute inset-0 z-20"
        >
          <Canvas
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            camera={{ position: [0, 0, 8.2], fov: 45 }}
            frameloop="demand"
          >
            <Suspense fallback={null}>
              <SwitcherCanvasScene
                mouseRef={mouseRef}
                groupRefs={groupRefs}
              />
            </Suspense>
          </Canvas>
        </div>

        {/* ── Top Best-Sellers Navigation Pills (z-30) ─────────────── */}
        <div className="absolute top-20 sm:top-24 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 p-1 rounded-full border border-white/10 bg-black/50 backdrop-blur-md">
          {BEST_SELLERS.map((item, idx) => {
            const isActive = activeItemIndex === idx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  activeItemIndexRef.current = idx;
                  setActiveItemIndex(idx);
                }}
                className="px-4 py-1.5 rounded-full font-plex-mono text-[10px] sm:text-xs uppercase tracking-widest transition-all duration-300 cursor-pointer"
                style={{
                  background: isActive ? "#ff4500" : "transparent",
                  color: isActive ? "#ffffff" : "rgba(244, 244, 240, 0.5)",
                  fontWeight: isActive ? 700 : 500,
                }}
              >
                {`0${idx + 1} // ${item.id.split("-")[0]}`}
              </button>
            );
          })}
        </div>

        {/* ── Synchronized Bottom Description Overlay (z-30) ───────── */}
        <div
          ref={bottomContentRef}
          data-testid="climax-text-content"
          className="pointer-events-auto absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center text-center px-6 max-w-2xl w-full will-change-[transform,opacity]"
          style={{ opacity: 0 }}
        >
          <div className="inline-flex items-center gap-2 font-plex-mono text-[10px] uppercase tracking-[0.3em] text-[#ff5e1a] mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff5e1a] animate-ping" />
            ACTE 4 — LE CLIMAX // 3D SWITCHER
          </div>

          <p className="font-satoshi text-xs sm:text-sm md:text-base text-[#f4f4f0]/80 leading-relaxed max-w-lg">
            {currentItem.description[locale]}
          </p>

          <div className="font-plex-mono text-xl sm:text-3xl text-[#f4f4f0] tracking-wider mt-3 font-bold">
            {currentItem.price}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            aria-label={
              currentItem.id === "texas-monster-burger"
                ? "Commander le Texas Monster Burger"
                : `Commander le ${currentItem.name.fr}`
            }
            className="mt-4 group relative inline-flex items-center gap-3 font-plex-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] transition-all duration-300 py-3 px-8 sm:py-3.5 sm:px-10 rounded-full border border-white/30 hover:border-[#ff5e1a] bg-black/70 hover:bg-[#ff5e1a]/20 backdrop-blur-md cursor-pointer shadow-[0_0_20px_rgba(255,69,0,0.25)]"
          >
            <span className="h-2 w-2 rounded-full bg-[#ff5e1a] transition-all duration-300 group-hover:scale-125 shadow-[0_0_8px_#ff5e1a]" />
            <span>
              {isAdded
                ? locale === "en"
                  ? "Added to Cart ✓"
                  : "Ajouté au Panier ✓"
                : locale === "en"
                ? "Order this Best-Seller →"
                : "Commander ce Best-Seller →"}
            </span>
          </button>
        </div>

        {/* Bottom indicator hint */}
        <div className="pointer-events-none absolute bottom-4 left-8 right-8 z-20 hidden md:flex items-center justify-between font-plex-mono text-[10px] uppercase tracking-widest text-white/30">
          <span>SCROLL TO EJECT &amp; SWITCH</span>
          <span>3 BEST-SELLERS TEXAS GRILLZ</span>
        </div>
      </div>
    </section>
  );
}
