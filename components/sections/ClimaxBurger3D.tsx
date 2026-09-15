"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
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
  bgTitle: string;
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
    bgTitle: "TEXAS MONSTER",
    badge: "01 // CRUNCH SIGNATURE",
    description: {
      fr: "Double steak Black Angus 180g grillé sur flamme vive, double cheddar affiné coulant, bacon fumé croustillant au bois de hêtre et sauce secrète Texas Smoke.",
      en: "Double flame-grilled 180g Black Angus patty, aged melting cheddar, beechwood-smoked crispy bacon and Texas Smoke secret sauce.",
    },
    price: "6 500 FCFA",
    modelPath: "/models/texas-monster-burger.glb",
    scale: 3.8, // Gigantesque format restauré
    initialY: -2.0,
  },
  {
    id: "poulet-bbq-texan",
    name: {
      fr: "Poulet Braisé BBQ Texan",
      en: "Texas BBQ Braised Chicken",
    },
    bgTitle: "POULET BRAISÉ",
    badge: "02 // MARINADE 24H",
    description: {
      fr: "Demi-poulet fermier mariné 24h au piment doux et ail des bois, laqué à la flamme au miel épicé. Peau caramélisée et chair ultra-fondante.",
      en: "Half farm chicken marinated 24h with sweet pepper and wild garlic, fire-glazed with spiced honey. Crispy skin and tender juicy meat.",
    },
    price: "4 500 FCFA",
    modelPath: "/models/poulet-braise.glb",
    scale: 3.2,
    initialY: -2.0,
  },
  {
    id: "smokey-bbq-ribs",
    name: {
      fr: "Ribs Fumés BBQ",
      en: "Smokey BBQ Ribs",
    },
    bgTitle: "BBQ RIBS",
    badge: "03 // SLOW & LOW 6H",
    description: {
      fr: "Travers de porc cuits à basse température au bois de hêtre, caramélisés à la sauce barbecue miel-piment. Fondant absolu.",
      en: "Beechwood slow-smoked pork ribs, caramelized with sweet-chili barbecue glaze. Tender fall-off-the-bone texture.",
    },
    price: "7 500 FCFA",
    modelPath: "/models/smokey-bbq-ribs.glb",
    scale: 4.2,
    initialY: -2.0,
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

  useEffect(() => {
    if (typeof scene.traverse === "function") {
      scene.traverse((child) => {
        if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
          child.material.transparent = true;
          child.material.roughness = 0.38;
        }
      });
    }
  }, [scene]);

  return <primitive object={scene} scale={scale} dispose={null} />;
}

interface SwitcherCanvasSceneProps {
  mouseRef: React.RefObject<{ x: number; y: number }>;
  groupRefs: React.RefObject<Group | null>[];
  hasEnteredPinRef: React.RefObject<boolean>;
  hasDroppedRef: React.RefObject<boolean>;
}

function SwitcherCanvasScene({
  mouseRef,
  groupRefs,
  hasEnteredPinRef,
  hasDroppedRef,
}: SwitcherCanvasSceneProps) {
  useFrame((_, delta) => {
    const mx = mouseRef.current?.x ?? 0;
    const my = mouseRef.current?.y ?? 0;

    // Automatic trigger of the heavy entrance bounce drop once mounted
    const g0 = groupRefs[0].current;
    if (g0 && hasEnteredPinRef.current && !hasDroppedRef.current) {
      hasDroppedRef.current = true;
      gsap.fromTo(
        g0.position,
        { y: 6 },
        {
          y: -2.0,
          duration: 1.5,
          ease: "bounce.out",
          overwrite: "auto",
        }
      );
    }

    // Apply interactive mouse tracking tilt + idle spin on each mounted model
    groupRefs.forEach((ref) => {
      const g = ref.current;
      if (!g) return;

      const isVisible = Math.abs(g.position.x) < 8;
      if (isVisible && g.rotation) {
        g.rotation.y = MathUtils.lerp(
          g.rotation.y,
          g.rotation.y + mx * 0.12 + delta * 0.08,
          0.06
        );
        g.rotation.x = MathUtils.lerp(g.rotation.x, -my * 0.25, 0.06);
      }
    });
  });

  return (
    <>
      <ambientLight intensity={1.4} color="#fff4e0" />
      <directionalLight position={[5, 8, 5]} intensity={3.5} color="#ffedd5" />
      <directionalLight position={[-5, -2, -3]} intensity={2.0} color="#ff4500" />
      <directionalLight position={[0, -5, 2]} intensity={1.5} color="#ff8c00" />

      {BEST_SELLERS.map((item, index) => (
        <group
          key={item.id}
          // Model 0 starts at [0, -0.4, 0] by default (or drops from y: 6)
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

  const hasEnteredPinRef = useRef(false);
  const hasDroppedRef = useRef(false);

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
        scrub: 1.0,
        refreshPriority: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const radius = Math.min(150, self.progress * 150);
          if (clipWrapperRef.current) {
            const val = `circle(${radius}% at 50% 50%)`;
            clipWrapperRef.current.style.clipPath = val;
            clipWrapperRef.current.style.setProperty("-webkit-clip-path", val);
          }
        },
      });

      // ── 2. Independent Entrance Heavy Drop Timeline (Bounce from y: 6 to y: -0.4) ──
      const dropTrigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        onEnter: () => {
          hasEnteredPinRef.current = true;
          if (clipWrapperRef.current) {
            clipWrapperRef.current.style.clipPath = "circle(150% at 50% 50%)";
            clipWrapperRef.current.style.setProperty("-webkit-clip-path", "circle(150% at 50% 50%)");
          }
          const g0 = model0Ref.current;
          if (g0 && !hasDroppedRef.current) {
            hasDroppedRef.current = true;
            gsap.fromTo(
              g0.position,
              { y: 6 },
              {
                y: -2.0,
                duration: 1.5,
                ease: "bounce.out",
                overwrite: "auto",
              }
            );
          }
        },
      });

      // ── 3. Master 3D Eject Switcher Timeline (Pinned horizontal scroll) ──
      const pinTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=240%",
          pin: true,
          pinSpacing: true,
          scrub: 1.5,
          refreshPriority: 1,
          invalidateOnRefresh: true,
          onEnter: () => {
            if (clipWrapperRef.current) {
              clipWrapperRef.current.style.clipPath = "circle(150% at 50% 50%)";
              clipWrapperRef.current.style.setProperty(
                "-webkit-clip-path",
                "circle(150% at 50% 50%)"
              );
            }
          },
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

              // Fluid crossfade of background monumental text
              if (bgTitleRef.current) {
                gsap.fromTo(
                  bgTitleRef.current,
                  { scale: 0.94, opacity: 0.1 },
                  { scale: 1, opacity: 0.45, duration: 0.45, ease: "power3.out" }
                );
              }

              // Smooth bottom content update
              if (bottomContentRef.current) {
                gsap.fromTo(
                  bottomContentRef.current,
                  { y: 12, opacity: 0.4 },
                  { y: 0, opacity: 1, duration: 0.35, ease: "power4.out" }
                );
              }
            }
          },
        },
      });

      // ── 4. Seamless 3D Ejection Switcher Logic (x: 0 -> -25 & x: 25 -> 0) ──
      const g0 = model0Ref.current;
      const g1 = model1Ref.current;
      const g2 = model2Ref.current;

      if (g0 && g1 && g2) {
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
        dropTrigger.kill();
        pinTl.kill();
      };
    },
    { dependencies: [isAppReady], scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Climax Burger 3D"
      onPointerMove={handlePointerMove}
      className="relative z-10 h-screen w-full overflow-hidden"
      style={{ background: "#0a0a09" }}
    >
      {/* ── Circular Expanding Mask Container ── */}
      <div
        ref={clipWrapperRef}
        data-testid="climax-clip-wrapper"
        className="relative h-full w-full will-change-[clip-path]"
        style={{
          clipPath: "circle(0% at 50% 50%)",
          WebkitClipPath: "circle(0% at 50% 50%)",
        }}
      >
        {/* Subtle Radial Glow in Center */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[750px] w-[750px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[140px] opacity-25"
          style={{
            background:
              "radial-gradient(circle, #ff4500 0%, #ff5e1a 40%, transparent 75%)",
          }}
        />

        {/* ── COUCHE 1 (Arrière-plan, z-0) : Texte Monumental Creux ───── */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center select-none z-0 overflow-hidden px-4"
        >
          <span
            ref={bgTitleRef}
            className="font-clash font-black uppercase text-center tracking-tighter text-transparent whitespace-nowrap leading-none select-none transition-transform will-change-[transform,opacity]"
            style={{
              fontSize: "clamp(5rem, 16vw, 20rem)",
              WebkitTextStroke: "1.5px #ff4500",
              textShadow: "0 0 60px rgba(255, 69, 0, 0.25)",
              opacity: 0.4,
            }}
          >
            {currentItem.bgTitle}
          </span>
        </div>

        {/* Accessible SEO Watermark Text */}
        <span className="sr-only">MONSTER</span>

        {/* ── COUCHE 2 (Milieu, z-10) : Canvas 3D R3F Burger ─────────── */}
        <div
          data-testid="climax-3d-canvas-wrapper"
          className="pointer-events-none absolute inset-0 z-10"
        >
          <Canvas
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            camera={{ position: [0, 0, 8.2], fov: 45 }}
            frameloop="always"
          >
            <Suspense fallback={null}>
              <SwitcherCanvasScene
                mouseRef={mouseRef}
                groupRefs={groupRefs}
                hasEnteredPinRef={hasEnteredPinRef}
                hasDroppedRef={hasDroppedRef}
              />
            </Suspense>
          </Canvas>
        </div>

        {/* ── COUCHE 3 (Premier plan, z-20) : Texte Solide par-dessus le Burger ─ */}
        <div
          ref={bottomContentRef}
          data-testid="climax-text-content"
          className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between items-center py-16 sm:py-20 px-6 select-none"
        >
          {/* Top Best-Sellers Navigation Pills */}
          <div className="pointer-events-auto flex items-center gap-2 p-1 rounded-full border border-white/10 bg-black/60 backdrop-blur-md mt-2">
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
                    color: isActive ? "#ffffff" : "rgba(244, 244, 240, 0.6)",
                    fontWeight: isActive ? 700 : 500,
                  }}
                >
                  {`0${idx + 1} // ${item.id.split("-")[0]}`}
                </button>
              );
            })}
          </div>

          {/* Central Foreground Solid Text (Pardessus le Burger 3D) */}
          <div className="flex flex-col items-center text-center max-w-2xl px-4 mt-auto mb-auto translate-y-6 sm:translate-y-8">
            <div className="font-plex-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#ff4500] font-semibold mb-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              ACTE 4 — LE CLIMAX // 3D SWITCHER
            </div>
            <h2
              className="font-clash text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase text-[#f4f4f0] tracking-tighter leading-none drop-shadow-[0_4px_30px_rgba(0,0,0,0.95)]"
            >
              {currentItem.bgTitle}
            </h2>
            <div className="font-plex-mono text-[10px] sm:text-xs uppercase tracking-widest text-[#ff5e1a] font-bold mt-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              {`${currentItem.name[locale]} // ${currentItem.badge}`}
            </div>
            <p className="font-satoshi text-xs sm:text-sm md:text-base text-[#f4f4f0]/90 max-w-md text-center mt-3 leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
              {currentItem.description[locale]}
            </p>
          </div>

          {/* Bottom Price & Order CTA */}
          <div className="flex flex-col items-center text-center max-w-xl w-full mb-2">
            <div className="font-plex-mono text-2xl sm:text-4xl text-[#f4f4f0] tracking-wider font-bold drop-shadow-[0_2px_15px_rgba(0,0,0,0.95)]">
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
              className="pointer-events-auto mt-3 group relative inline-flex items-center justify-center font-plex-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] transition-all duration-300 py-3 px-8 sm:py-3.5 sm:px-10 rounded-full border border-white/25 hover:border-[#ff4500] bg-black/85 hover:bg-[#ff4500]/25 backdrop-blur-md cursor-pointer shadow-[0_0_20px_rgba(255,69,0,0.25)]"
            >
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
          <div className="pointer-events-none absolute bottom-4 left-8 right-8 hidden md:flex items-center justify-between font-plex-mono text-[10px] uppercase tracking-widest text-white/30">
            <span>SCROLL TO EJECT &amp; SWITCH</span>
            <span>3 BEST-SELLERS TEXAS GRILLZ</span>
          </div>
        </div>
      </div>
    </section>
  );
}
