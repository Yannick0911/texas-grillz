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
  price: string;
  description: { fr: string; en: string };
  modelPath: string;
  scale: number;
  initialY: number;
}

export const BEST_SELLERS: BestSellerItem[] = [
  {
    id: "texas-monster-burger",
    name: { fr: "TEXAS MONSTER (BURGER CRUNCH)", en: "TEXAS MONSTER (CRUNCH BURGER)" },
    badge: "01 // LE HIT 3D",
    price: "6 500 FCFA",
    description: {
      fr: "Double steak de bœuf braisé 180g, cheddar fondu coulant, bacon croustillant, oignons caramélisés, sauce barbecue fumée maison.",
      en: "Double 180g braised beef patty, melted cheddar, crispy bacon, caramelized onions, house smoked BBQ sauce.",
    },
    modelPath: "/models/texas-monster-burger.glb",
    scale: 3.6,
    initialY: -0.3,
  },
  {
    id: "poulet-braise-texas",
    name: { fr: "POULET BBQ TEXAN", en: "TEXAS BBQ CHICKEN" },
    badge: "02 // BRAISE LÉGENDAIRE",
    price: "3 500 / 6 500 FCFA",
    description: {
      fr: "Poulet fermier mariné 24h aux épices fumées Texas, grillé à la flamme vive. Peau croustillante, chair fondante et jus scellé.",
      en: "Free-range chicken marinated 24h in Texas smoked spices, seared over live flame. Crispy skin and tender, juicy meat.",
    },
    modelPath: "/models/poulet-braise.glb",
    scale: 3.2,
    initialY: -0.2,
  },
  {
    id: "travers-porc-fume",
    name: { fr: "RIBS FUMÉS BBQ", en: "SMOKED BBQ RIBS" },
    badge: "03 // SLOW & LOW 6H",
    price: "7 500 FCFA",
    description: {
      fr: "Travers de porc cuits à basse température au bois de hêtre, caramélisés à la sauce barbecue miel-piment. Fondant absolu.",
      en: "Pork ribs slow-cooked over beechwood, caramelized in sweet honey-chili barbecue glaze. Pure melt-in-mouth texture.",
    },
    modelPath: "/models/smokey-bbq-ribs.glb",
    scale: 3.4,
    initialY: -0.25,
  },
];

interface SwitcherModelInstanceProps {
  modelPath: string;
  scale: number;
  initialY: number;
  groupRef: React.RefObject<Group | null>;
}

function SwitcherModelInstance({
  modelPath,
  scale,
  initialY,
  groupRef,
}: SwitcherModelInstanceProps) {
  const { scene } = useGLTF(modelPath);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    group.scale?.setScalar(scale);
    group.position?.set(0, initialY, 0);

    if (typeof group.traverse === "function") {
      group.traverse((child) => {
        if (child instanceof Mesh && child.material instanceof MeshStandardMaterial) {
          child.material.transparent = true;
          child.material.roughness = 0.38;
        }
      });
    }

    if (typeof invalidate === "function") invalidate();
  }, [scale, initialY, groupRef, invalidate]);

  return <primitive ref={groupRef} object={scene} dispose={null} />;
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
          // Position items 1 and 2 far right initially (x: 15)
          position={[index === 0 ? 0 : 15, 0, 0]}
          ref={groupRefs[index]}
        >
          <SwitcherModelInstance
            modelPath={item.modelPath}
            scale={item.scale}
            initialY={item.initialY}
            groupRef={groupRefs[index]}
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
  const textContentRef = useRef<HTMLDivElement>(null);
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
              if (textContentRef.current) {
                gsap.fromTo(
                  textContentRef.current,
                  { scale: 0.94, opacity: 0.2 },
                  { scale: 1, opacity: 1, duration: 0.3, ease: "power4.out" }
                );
              }
            }

            // Entry reveal on text (0 -> 0.2)
            if (textContentRef.current && p <= 0.25) {
              const textP = Math.min(1, p / 0.2);
              textContentRef.current.style.opacity = String(textP);
              textContentRef.current.style.transform = `translate3d(0, ${20 * (1 - textP)}px, 0)`;
            }
          },
        },
      });

      // ── Switcher Animations: Eject x: -15 (power4.in) & Arrive x: 15 -> 0 (power4.out) ──
      const g0 = model0Ref.current;
      const g1 = model1Ref.current;
      const g2 = model2Ref.current;

      // ── 3. Vertical Drop with Bounce (Separated Entry Animation) ──
      let hasDropped = false;
      let dropTrigger: ScrollTrigger | null = null;

      if (g0 && g1 && g2) {
        // Initial placement: Burger Crunch suspended at y: 5 waiting for pin
        gsap.set(g0.position, { x: 0, y: 5 });
        gsap.set(g1.position, { x: 15 });
        gsap.set(g2.position, { x: 15 });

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

        // Phase 1 -> 2: Eject 0 to -15, Bring 1 from 15 to 0
        pinTl
          .to(
            g0.position,
            {
              x: -15,
              ease: "power4.in",
              duration: 0.25,
            },
            0.35
          )
          .fromTo(
            g1.position,
            { x: 15 },
            {
              x: 0,
              ease: "power4.out",
              duration: 0.25,
            },
            0.45
          );

        // Phase 2 -> 3: Eject 1 to -15, Bring 2 from 15 to 0
        pinTl
          .to(
            g1.position,
            {
              x: -15,
              ease: "power4.in",
              duration: 0.25,
            },
            0.70
          )
          .fromTo(
            g2.position,
            { x: 15 },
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
        {/* Giant Watermark Background */}
        <span
          aria-hidden="true"
          className="font-clash pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[26vw] font-bold text-white/[0.03] select-none leading-none z-0 whitespace-nowrap"
        >
          MONSTER
        </span>

        {/* ── 3D Canvas Layer with Preloaded Switcher ─────────────── */}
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
            <Suspense fallback={null}>
              <SwitcherCanvasScene
                mouseRef={mouseRef}
                groupRefs={groupRefs}
              />
            </Suspense>
          </Canvas>
        </div>

        {/* ── Best-Sellers Interactive Navigation Pills ──────────── */}
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 p-1 rounded-full border border-white/10 bg-black/40 backdrop-blur-md">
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

        {/* ── Synchronized Text Content Overlay (z-20) ────────────── */}
        <div
          ref={textContentRef}
          data-testid="climax-text-content"
          className="pointer-events-auto relative z-20 flex flex-col items-center text-center px-6 max-w-4xl will-change-[transform,opacity]"
          style={{ opacity: 0 }}
        >
          <div className="inline-flex items-center gap-2 font-plex-mono text-xs uppercase tracking-[0.3em] text-[#ff5e1a] mb-4">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff5e1a] animate-ping" />
            ACTE 4 — LE CLIMAX // 3D SWITCHER
          </div>

          <span className="font-plex-mono text-[11px] sm:text-xs uppercase tracking-[0.25em] text-[#ff4500] mb-2 font-semibold">
            {currentItem.badge}
          </span>

          <h2
            className="font-clash text-4xl sm:text-6xl md:text-8xl font-semibold uppercase leading-[0.9] tracking-tighter"
            style={{ color: "#f4f4f0" }}
          >
            {currentItem.name[locale]}
          </h2>

          <p className="font-satoshi text-sm sm:text-base md:text-lg text-[#f4f4f0]/70 max-w-xl mt-5 leading-relaxed min-h-[48px]">
            {currentItem.description[locale]}
          </p>

          <div className="font-plex-mono text-2xl sm:text-4xl text-[#f4f4f0] tracking-wider mt-5 font-bold">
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
            className="mt-8 group relative inline-flex items-center gap-4 font-plex-mono text-xs sm:text-sm font-bold uppercase tracking-[0.25em] transition-all duration-300 py-4 px-8 sm:py-5 sm:px-12 rounded-full border-2 border-white/30 hover:border-[#ff5e1a] bg-black/60 hover:bg-[#ff5e1a]/15 backdrop-blur-md cursor-pointer"
            style={{
              color: isAdded ? "#ff5e1a" : "#f4f4f0",
              borderColor: isAdded ? "#ff5e1a" : undefined,
            }}
          >
            <span>{isAdded ? "AJOUTÉ AU PANIER ✓" : "COMMANDER CE BEST-SELLER"}</span>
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
            SCROLL TO EJECT &amp; SWITCH
          </span>
          <span className="font-plex-mono text-xs tracking-widest text-[#f4f4f0]/40 uppercase">
            3 BEST-SELLERS TEXAS GRILLZ
          </span>
        </div>
      </div>
    </section>
  );
}
