"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useCart } from "@/lib/cart/CartContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { unitPriceOf } from "@/lib/data/menu";
import { BEST_SELLERS, type BestSellerItem } from "@/lib/data/best-sellers";
import { useExperienceEnabled } from "@/lib/capabilities";
import { useReducedMotion } from "@/lib/motion";
import { COURBE, DUREE, INERTIE } from "@/lib/motion-tokens";

const ClimaxScene3D = dynamic(() => import("@/components/three/ClimaxScene3D"), { ssr: false });

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function formatBestSellerPrice(item: BestSellerItem): string {
  return `${unitPriceOf(item.id, item.variant).toLocaleString("fr-FR")} FCFA`;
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
  const experienceEnabled = useExperienceEnabled();
  const reducedMotion = useReducedMotion();
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!experienceEnabled || !section) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(section);
    return () => observer.disconnect();
  }, [experienceEnabled]);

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
      if (!isAppReady || reducedMotion || !sectionRef.current || !clipWrapperRef.current) return;

      // ── 1. Circular Clip-path transition (Early start top 85% to top top) ──
      const clipTrigger = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 85%",
        end: "top top",
        scrub: INERTIE.vive,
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
          scrub: INERTIE.moyenne,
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
                  { scale: 1, opacity: 0.45, duration: DUREE.court, ease: COURBE.entree }
                );
              }

              // Smooth central text update
              if (centralTextRef.current) {
                gsap.fromTo(
                  centralTextRef.current,
                  { opacity: 0.3 },
                  { opacity: 1, duration: DUREE.court, ease: COURBE.entree }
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
    { dependencies: [isAppReady, reducedMotion], scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Les incontournables"
      onPointerMove={handlePointerMove}
      className="relative z-10 h-screen w-full overflow-hidden"
      style={{ background: "var(--color-background)" }}
    >
      {/* ── Circular Expanding Mask Container ── */}
      <div
        ref={clipWrapperRef}
        data-testid="climax-clip-wrapper"
        className="relative flex h-full w-full items-center justify-center overflow-hidden will-change-[clip-path]"
        style={{
          // Sans mouvement : section ouverte d'emblée (pas de révélation circulaire).
          clipPath: reducedMotion ? "none" : "circle(0% at 50% 50%)",
          WebkitClipPath: reducedMotion ? "none" : "circle(0% at 50% 50%)",
        }}
      >
        {/* Subtle Radial Glow in Center */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[750px] w-[750px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25"
          style={{
            background:
              "radial-gradient(circle, rgba(255,69,0,0.85) 0%, rgba(255,94,26,0.35) 30%, rgba(255,94,26,0.1) 50%, transparent 68%)",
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

        {/* ── COUCHE 2 (Milieu, z-10) : Canvas 3D R3F Switcher ─────────── */}
        <div
          data-testid="climax-3d-canvas-wrapper"
          className="pointer-events-none absolute inset-0 z-10"
        >
          {experienceEnabled ? (
            <ClimaxScene3D
              active={inView}
              activeIndex={activeItemIndex}
              mouseRef={mouseRef}
              hasEnteredPinRef={hasEnteredPinRef}
              hasDroppedRef={hasDroppedRef}
              switchTriggerRef={switchTriggerRef}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center -translate-y-[8vh]">
              <div className="relative aspect-square w-[min(78vw,460px)]">
                {BEST_SELLERS.map((item, idx) => (
                  <Image
                    key={item.id}
                    data-testid="climax-poster"
                    src={item.poster}
                    alt={idx === activeItemIndex ? item.name[locale] : ""}
                    fill
                    sizes="(max-width: 640px) 78vw, 460px"
                    className={`object-contain transition-opacity duration-500 ${
                      idx === activeItemIndex ? "opacity-100" : "opacity-0"
                    }`}
                    style={{
                      maskImage: "radial-gradient(circle at center, black 42%, transparent 70%)",
                      WebkitMaskImage: "radial-gradient(circle at center, black 42%, transparent 70%)",
                    }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── COUCHE 3 (Premier plan, z-20) : Texte Solide par-dessus le Modèle ─ */}
        <div
          data-testid="climax-text-content"
          className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between items-center pt-16 sm:pt-20 pb-8 sm:pb-12 px-6 select-none"
        >
          {/* Top Best-Sellers Navigation Pills */}
          <div className="pointer-events-auto flex items-center gap-2 p-1 rounded-full border border-white/10 bg-black/80 mt-2">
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
                  className="min-h-11 px-4 py-1.5 rounded-full font-plex-mono text-micro sm:text-xs uppercase tracking-widest transition-all duration-300 cursor-pointer"
                  style={{
                    background: isActive ? "var(--color-accent-braise)" : "transparent",
                    color: isActive ? "var(--color-background)" : "var(--color-ink-muted)",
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
            <div className="font-plex-mono text-micro sm:text-xs uppercase tracking-[0.3em] text-accent-braise font-semibold mb-1 text-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              Les incontournables de la maison
            </div>
            <h2
              className="font-clash text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black uppercase text-foreground tracking-tighter leading-none text-shadow-[0_4px_30px_rgba(0,0,0,0.95)]"
            >
              {currentItem.bgTitle}
            </h2>
            <div className="font-plex-mono text-micro sm:text-xs uppercase tracking-widest text-[#ff5e1a] font-bold mt-2 text-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              {`${currentItem.name[locale]} · ${currentItem.badge[locale]}`}
            </div>
            <p className="font-satoshi text-xs sm:text-sm md:text-base text-foreground/90 max-w-md text-center mt-3 leading-relaxed text-shadow-[0_2px_12px_rgba(0,0,0,0.95)] line-clamp-3 sm:line-clamp-none">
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
              className="font-plex-mono text-2xl sm:text-4xl text-foreground tracking-wider font-bold text-shadow-[0_2px_15px_rgba(0,0,0,0.95)]"
            >
              {formatBestSellerPrice(currentItem)}
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              aria-label={`${locale === "en" ? "Add to cart" : "Ajouter au panier"} : ${currentItem.name[locale]}`}
              className="mt-3 group relative inline-flex items-center justify-center font-plex-mono text-xs sm:text-sm font-bold uppercase tracking-[0.2em] transition-all duration-300 py-3 px-8 sm:py-3.5 sm:px-10 rounded-full border border-white/25 hover:border-accent-braise bg-black/85 hover:bg-accent-braise/25 cursor-pointer shadow-[0_0_20px_rgba(255,69,0,0.25)]"
            >
              <span>
                {isAdded
                  ? locale === "en"
                    ? "Added to cart"
                    : "Ajouté au panier"
                  : locale === "en"
                  ? "Add to cart →"
                  : "Ajouter au panier →"}
              </span>
            </button>
          </div>

          {/* Bottom indicator hint */}
          <div className="pointer-events-none absolute bottom-4 left-8 right-8 hidden md:flex items-center justify-between font-plex-mono text-micro uppercase tracking-widest text-ink-muted">
            <span>Faites défiler pour changer de plat</span>
            <span>3 incontournables Texas GrillZ</span>
          </div>
        </div>
      </div>
    </section>
  );
}
