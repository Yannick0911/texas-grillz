"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial, MathUtils, type Group } from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useCart } from "@/lib/cart/CartContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { unitPriceOf } from "@/lib/data/menu";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// Preload all 3 best-seller models upfront so switching is zero-latency
useGLTF.preload("/models/texas-monster-burger.glb");
useGLTF.preload("/models/poulet-braise.glb");
useGLTF.preload("/models/smokey-bbq-ribs.glb");

export interface BestSellerItem {
  /** Identifiant de `menu.ts` : le prix affiché et le prix du panier viennent de la même source. */
  id: string;
  variant?: string;
  name: { fr: string; en: string };
  shortName: string;
  bgTitle: string;
  badge: { fr: string; en: string };
  description: { fr: string; en: string };
  modelPath: string;
  poster: string;
  scale: number;
  initialY: number;
}

export const BEST_SELLERS: BestSellerItem[] = [
  {
    id: "texas-monster-burger",
    name: { fr: "Texas Monster Burger", en: "Texas Monster Burger" },
    shortName: "Burger",
    bgTitle: "TEXAS MONSTER",
    badge: { fr: "Signature croustillante", en: "Crunchy signature" },
    description: {
      fr: "Double steak Black Angus 180g grillé sur flamme vive, double cheddar affiné coulant, bacon fumé croustillant au bois de hêtre et sauce secrète Texas Smoke.",
      en: "Double flame-grilled 180g Black Angus patty, aged melting cheddar, beechwood-smoked crispy bacon and Texas Smoke secret sauce.",
    },
    modelPath: "/models/texas-monster-burger.glb",
    poster: "/images/menu/texas-monster-burger.jpg",
    scale: 3.8,
    initialY: -2.0,
  },
  {
    id: "poulet-braise-texas",
    variant: "Demi",
    name: { fr: "Demi-poulet braisé Texas", en: "Texas braised half chicken" },
    shortName: "Poulet",
    bgTitle: "POULET BRAISÉ",
    badge: { fr: "Marinade 24 h", en: "24-hour marinade" },
    description: {
      fr: "Demi-poulet fermier mariné 24h au piment doux et ail des bois, laqué à la flamme au miel épicé. Peau caramélisée et chair ultra-fondante.",
      en: "Half farm chicken marinated 24h with sweet pepper and wild garlic, fire-glazed with spiced honey. Crispy skin and tender juicy meat.",
    },
    modelPath: "/models/poulet-braise.glb",
    poster: "/images/menu/poulet-braise.jpg",
    scale: 3.2,
    initialY: -2.0,
  },
  {
    id: "travers-porc-fume",
    name: { fr: "Travers de porc fumé", en: "Smoked pork ribs" },
    shortName: "Ribs",
    bgTitle: "BBQ RIBS",
    badge: { fr: "Cuisson lente 6 h", en: "6-hour slow cook" },
    description: {
      fr: "Travers de porc cuits à basse température au bois de hêtre, caramélisés à la sauce barbecue miel-piment. Fondant absolu.",
      en: "Beechwood slow-smoked pork ribs, caramelized with sweet-chili barbecue glaze. Tender fall-off-the-bone texture.",
    },
    modelPath: "/models/smokey-bbq-ribs.glb",
    poster: "/images/menu/smokey-bbq-ribs.jpg",
    scale: 4.2,
    initialY: -2.0,
  },
];

function formatBestSellerPrice(item: BestSellerItem): string {
  return `${unitPriceOf(item.id, item.variant).toLocaleString("fr-FR")} FCFA`;
}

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
  activeIndex: number;
  mouseRef: React.RefObject<{ x: number; y: number }>;
  hasEnteredPinRef: React.RefObject<boolean>;
  hasDroppedRef: React.RefObject<boolean>;
  switchTriggerRef: React.MutableRefObject<((targetIdx: number, prevIdx: number) => void) | null>;
}

function SwitcherCanvasScene({
  activeIndex,
  mouseRef,
  hasEnteredPinRef,
  hasDroppedRef,
  switchTriggerRef,
}: SwitcherCanvasSceneProps) {
  const model0Ref = useRef<Group>(null);
  const model1Ref = useRef<Group>(null);
  const model2Ref = useRef<Group>(null);

  const prevActiveIndexRef = useRef(activeIndex);

  const triggerSwitch = useCallback((targetIdx: number, prevIdx: number) => {
    if (targetIdx === prevIdx) return;

    const refs = [model0Ref, model1Ref, model2Ref];
    const gPrev = refs[prevIdx]?.current;
    const gTarget = refs[targetIdx]?.current;
    const direction = targetIdx > prevIdx ? 1 : -1;

    if (gPrev) {
      // Éjection nerveuse : duration: 0.6, ease: "power4.in"
      gsap.to(gPrev.position, {
        x: direction > 0 ? -25 : 25,
        duration: 0.6,
        ease: "power4.in",
        overwrite: "auto",
      });
    }

    if (gTarget) {
      // Positionne le modèle entrant hors-champ via gsap.set
      gsap.set(gTarget.position, {
        x: direction > 0 ? 25 : -25,
        y: -2.0,
      });

      // Entrée lourde au centre : duration: 0.8, ease: "back.out(1.2)"
      gsap.to(gTarget.position, {
        x: 0,
        duration: 0.8,
        ease: "back.out(1.2)",
        overwrite: "auto",
      });
    }

    // Parquer les modèles inactifs hors champ
    refs.forEach((ref, idx) => {
      if (idx !== targetIdx && idx !== prevIdx) {
        const g = ref.current;
        if (g) {
          gsap.set(g.position, {
            x: idx < targetIdx ? -25 : 25,
            y: -2.0,
          });
        }
      }
    });
  }, []);

  // Expose la transition 3D synchrone au composant parent
  useEffect(() => {
    switchTriggerRef.current = triggerSwitch;
    return () => {
      switchTriggerRef.current = null;
    };
  }, [triggerSwitch, switchTriggerRef]);

  // Synchronisation avec les changements de state React
  useEffect(() => {
    if (prevActiveIndexRef.current !== activeIndex) {
      const prev = prevActiveIndexRef.current;
      prevActiveIndexRef.current = activeIndex;
      triggerSwitch(activeIndex, prev);
    }
  }, [activeIndex, triggerSwitch]);

  useFrame((_, delta) => {
    const mx = mouseRef.current?.x ?? 0;
    const my = mouseRef.current?.y ?? 0;

    // Déclenchement automatique de la chute lourde du burger à l'entrée dans le pin
    const g0 = model0Ref.current;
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

    // Interactive mouse tracking tilt + rotation continue sur le modèle visible
    const refs = [model0Ref, model1Ref, model2Ref];
    refs.forEach((ref) => {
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

      {BEST_SELLERS.map((item, index) => {
        const targetRef = index === 0 ? model0Ref : index === 1 ? model1Ref : model2Ref;
        return (
          <group
            key={item.id}
            position={[index === 0 ? 0 : 25, index === 0 ? 6 : item.initialY, 0]}
            ref={targetRef}
          >
            <SwitcherModelInstance
              modelPath={item.modelPath}
              scale={item.scale}
            />
          </group>
        );
      })}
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
  const centralTextRef = useRef<HTMLDivElement>(null);
  const ctaContainerRef = useRef<HTMLDivElement>(null);
  const bgTitleRef = useRef<HTMLHeadingElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  const switchTriggerRef = useRef<((targetIdx: number, prevIdx: number) => void) | null>(null);

  const hasEnteredPinRef = useRef(false);
  const hasDroppedRef = useRef(false);

  const activeItemIndexRef = useRef(0);
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const [isAdded, setIsAdded] = useState(false);

  const currentItem = BEST_SELLERS[activeItemIndex] ?? BEST_SELLERS[0];

  const handleAddToCart = () => {
    addItem(currentItem.id, currentItem.variant);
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

      // ── 2. Independent Entrance Heavy Drop Trigger (Bounce from y: 6 to y: -2.0) ──
      const dropTrigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        onEnter: () => {
          hasEnteredPinRef.current = true;
          if (clipWrapperRef.current) {
            clipWrapperRef.current.style.clipPath = "circle(150% at 50% 50%)";
            clipWrapperRef.current.style.setProperty("-webkit-clip-path", "circle(150% at 50% 50%)");
          }
        },
      });

      // ── 3. Master 3D Pinned Switcher Timeline (Pinned horizontal scroll) ──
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

            // Sync active item index state based on scroll progress
            const targetIdx = p < 0.35 ? 0 : p < 0.70 ? 1 : 2;
            if (activeItemIndexRef.current !== targetIdx) {
              const prevIdx = activeItemIndexRef.current;
              activeItemIndexRef.current = targetIdx;
              setActiveItemIndex(targetIdx);

              // Transition 3D synchrone immédiate sans lag
              switchTriggerRef.current?.(targetIdx, prevIdx);

              // Fluid crossfade of background monumental text
              if (bgTitleRef.current) {
                gsap.fromTo(
                  bgTitleRef.current,
                  { scale: 0.94, opacity: 0.1 },
                  { scale: 1, opacity: 0.45, duration: 0.45, ease: "power3.out" }
                );
              }

              // Smooth central text update
              if (centralTextRef.current) {
                gsap.fromTo(
                  centralTextRef.current,
                  { opacity: 0.3 },
                  { opacity: 1, duration: 0.35, ease: "power4.out" }
                );
              }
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
        className="relative flex h-full w-full items-center justify-center overflow-hidden will-change-[clip-path]"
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
          className="pointer-events-none absolute inset-0 flex items-center justify-center select-none z-0 overflow-hidden px-4 translate-y-[14vh] sm:translate-y-[15vh]"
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

        {/* ── COUCHE 2 (Milieu, z-10) : Canvas 3D R3F Switcher ─────────── */}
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
                activeIndex={activeItemIndex}
                mouseRef={mouseRef}
                hasEnteredPinRef={hasEnteredPinRef}
                hasDroppedRef={hasDroppedRef}
                switchTriggerRef={switchTriggerRef}
              />
            </Suspense>
          </Canvas>
        </div>

        {/* ── COUCHE 3 (Premier plan, z-20) : Texte Solide par-dessus le Modèle ─ */}
        <div
          data-testid="climax-text-content"
          className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between items-center pt-16 sm:pt-20 pb-8 sm:pb-12 px-6 select-none"
        >
          {/* Top Best-Sellers Navigation Pills */}
          <div className="pointer-events-auto flex items-center gap-2 p-1 rounded-full border border-white/10 bg-black/60 backdrop-blur-md mt-2">
            {BEST_SELLERS.map((item, idx) => {
              const isActive = activeItemIndex === idx;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Voir ${item.name[locale]}`}
                  aria-pressed={isActive}
                  onClick={() => {
                    if (activeItemIndexRef.current === idx) return;
                    const prevIdx = activeItemIndexRef.current;
                    activeItemIndexRef.current = idx;
                    setActiveItemIndex(idx);
                    switchTriggerRef.current?.(idx, prevIdx);
                  }}
                  className="px-4 py-1.5 rounded-full font-plex-mono text-[10px] sm:text-xs uppercase tracking-widest transition-all duration-300 cursor-pointer"
                  style={{
                    background: isActive ? "#ff4500" : "transparent",
                    color: isActive ? "#ffffff" : "rgba(244, 244, 240, 0.6)",
                    fontWeight: isActive ? 700 : 500,
                  }}
                >
                  {`0${idx + 1} · ${item.shortName}`}
                </button>
              );
            })}
          </div>

          {/* Central Foreground Solid Text (Pardessus le Modèle 3D) */}
          <div
            ref={centralTextRef}
            className="flex flex-col items-center text-center max-w-2xl px-4 mt-auto mb-auto translate-y-[14vh] sm:translate-y-[15vh]"
          >
            <div className="font-plex-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] text-[#ff4500] font-semibold mb-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              ACTE 4 — LE CLIMAX // 3D SWITCHER
            </div>
            <h2
              className="font-clash text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase text-[#f4f4f0] tracking-tighter leading-none drop-shadow-[0_4px_30px_rgba(0,0,0,0.95)]"
            >
              {currentItem.bgTitle}
            </h2>
            <div className="font-plex-mono text-[10px] sm:text-xs uppercase tracking-widest text-[#ff5e1a] font-bold mt-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              {`${currentItem.name[locale]} · ${currentItem.badge[locale]}`}
            </div>
            <p className="font-satoshi text-xs sm:text-sm md:text-base text-[#f4f4f0]/90 max-w-md text-center mt-3 leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)] line-clamp-3 sm:line-clamp-none">
              {currentItem.description[locale]}
            </p>
          </div>

          {/* Bottom Price & Order CTA */}
          <div
            ref={ctaContainerRef}
            className="flex flex-col items-center text-center max-w-xl w-full mb-2 z-30 pointer-events-auto"
          >
            <div
              data-testid="best-seller-price"
              className="font-plex-mono text-2xl sm:text-4xl text-[#f4f4f0] tracking-wider font-bold drop-shadow-[0_2px_15px_rgba(0,0,0,0.95)]"
            >
              {formatBestSellerPrice(currentItem)}
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              aria-label={`Commander le ${currentItem.name.fr}`}
              className="mt-3 group relative inline-flex items-center justify-center font-plex-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] transition-all duration-300 py-3 px-8 sm:py-3.5 sm:px-10 rounded-full border border-white/25 hover:border-[#ff4500] bg-black/85 hover:bg-[#ff4500]/25 backdrop-blur-md cursor-pointer shadow-[0_0_20px_rgba(255,69,0,0.25)]"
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
