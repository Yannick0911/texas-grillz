"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { menuItems, type MenuItem, type PriceVariant } from "@/lib/data/menu";
import { useCart } from "@/lib/cart/CartContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useReducedMotion } from "@/lib/motion";
import { COURBE, INERTIE } from "@/lib/motion-tokens";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// Dishes with photos, excluding Texas Monster Burger which is reserved for Act 4 Climax
const FEATURED_ITEMS = menuItems.filter(
  (item): item is MenuItem & { image: string } =>
    Boolean(item.image) && item.id !== "texas-monster-burger"
);

function formatPrice(price: MenuItem["price"], locale: "fr" | "en"): string {
  if (price === undefined) return "";
  if (typeof price === "number") return `${price.toLocaleString("fr-FR")} FCFA`;
  return price
    .map(
      (variant: PriceVariant) =>
        `${variant.label[locale]}${locale === "fr" ? "\u00a0:" : ":"} ${variant.price.toLocaleString("fr-FR")} FCFA`
    )
    .join(" / ");
}

interface MenuHorizontalProps {
  isAppReady?: boolean;
}

export function MenuHorizontal({ isAppReady = true }: MenuHorizontalProps) {
  const { locale, t } = useLanguage();
  const { addItem } = useCart();
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const articleRefs = useRef<(HTMLElement | null)[]>([]);
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const titlePriceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [addedItemId, setAddedItemId] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();

  const handleAddToCart = (item: MenuItem) => {
    const defaultVariant = Array.isArray(item.price)
      ? item.price[0].label.fr
      : undefined;
    addItem(item.id, defaultVariant);
    setAddedItemId(item.id);
    setTimeout(() => {
      setAddedItemId((current) => (current === item.id ? null : current));
    }, 1500);
  };

  useGSAP(
    () => {
      if (!isAppReady || reducedMotion || !sectionRef.current || !trackRef.current) return;

      const itemsCount = FEATURED_ITEMS.length;
      if (itemsCount <= 1) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${Math.round((trackRef.current?.scrollWidth ?? window.innerWidth * 5) * 0.7)}`,
          pin: true,
          pinSpacing: true,
          scrub: INERTIE.lourde,
          refreshPriority: 2,
          invalidateOnRefresh: true,
        },
      });

      // Horizontal translation: convert vertical scroll into horizontal movement
      tl.to(
        trackRef.current,
        {
          x: () => {
            if (!trackRef.current) return 0;
            return -(trackRef.current.scrollWidth - window.innerWidth);
          },
          ease: COURBE.lineaire,
          duration: 1,
          force3D: true,
        },
        0
      );

      // 3D Coverflow rotateY effect based on scroll progression
      articleRefs.current.forEach((art, idx) => {
        if (!art) return;
        const segmentDuration = 1 / (itemsCount - 1);
        if (idx === 0) {
          // Panel 0: Starts facing camera (0deg) and rotates away (-25deg)
          tl.to(
            art,
            {
              rotateY: -25,
              transformOrigin: "center right",
              ease: COURBE.lineaire,
              duration: segmentDuration,
              force3D: true,
            },
            0
          );
        } else {
          // Panels 1..N: Face camera as they cross center, then turn away
          const startProgress = (idx - 1) * segmentDuration;
          tl.fromTo(
            art,
            {
              rotateY: 25,
              transformOrigin: "center left",
            },
            {
              rotateY: idx === itemsCount - 1 ? 0 : -25,
              ease: COURBE.lineaire,
              duration: segmentDuration * 1.5,
              force3D: true,
            },
            startProgress
          );
        }
      });

      // Text reveal on each dish as it crosses into view via containerAnimation
      articleRefs.current.forEach((art, idx) => {
        if (!art) return;
        const revealEl = titlePriceRefs.current[idx];
        if (!revealEl) return;

        if (idx === 0) {
          gsap.set(revealEl, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 });
        } else {
          gsap.fromTo(
            revealEl,
            { clipPath: "inset(0% 0% 100% 0%)", opacity: 0.3 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              ease: COURBE.douce,
              scrollTrigger: {
                trigger: art,
                containerAnimation: tl,
                start: "left 98%",
                end: "left 65%",
                scrub: INERTIE.vive,
              },
            }
          );
        }
      });

      // Floating parallax on images independent of the main translation
      imageRefs.current.forEach((imgEl, idx) => {
        if (!imgEl) return;
        tl.to(
          imgEl,
          {
            xPercent: idx % 2 === 0 ? 15 : -15,
            yPercent: idx % 2 === 0 ? -8 : 8,
            rotation: idx % 2 === 0 ? 6 : -6,
            ease: COURBE.lineaire,
            duration: 1,
            force3D: true,
          },
          0
        );
      });

      return () => {
        tl.kill();
      };
    },
    { scope: sectionRef, dependencies: [isAppReady, reducedMotion] }
  );

  return (
    <section
      ref={sectionRef}
      id="menu"
      aria-label="Menu Signature"
      className={`relative w-full overflow-hidden ${reducedMotion ? "pt-24" : "h-screen"}`}
      style={{
        background: "var(--color-background)",
        perspective: "1400px",
      }}
    >
      {/* ── Subtitle / Act Label ─────────────────────────────────── */}
      <div className="pointer-events-none absolute left-8 top-8 z-30 flex items-center sm:left-16 sm:top-12">
        <span className="font-plex-mono text-xs uppercase tracking-[0.3em] text-foreground/70">
          Menu signature
        </span>
      </div>

      {/* ── Horizontal Track with 3D Preservation ───────────────── */}
      <div
        ref={trackRef}
        data-testid="menu-horizontal-track"
        className={reducedMotion ? "flex flex-col" : "flex h-full w-max will-change-transform"}
        style={{ transformStyle: "preserve-3d" }}
      >
        {FEATURED_ITEMS.map((item, index) => {
          const isAdded = addedItemId === item.id;
          return (
            <article
              key={item.id}
              ref={(el) => {
                articleRefs.current[index] = el;
              }}
              aria-label={item.name[locale]}
              data-testid={`menu-item-${item.id}`}
              className={`relative flex ${reducedMotion ? "min-h-[80vh] w-full" : "h-full w-screen"} shrink-0 items-center justify-between px-8 sm:px-16 md:px-24 overflow-hidden select-none will-change-transform`}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Giant watermark number */}
              <span
                aria-hidden="true"
                className="font-clash pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 text-[32vw] font-bold text-white/[0.03] select-none leading-none z-0"
              >
                0{index + 1}
              </span>

              {/* Text composition (Anti-card, zero background, pure typography) */}
              <div className="relative z-20 flex flex-col justify-center max-w-2xl">
                <span className="font-plex-mono text-xs uppercase tracking-[0.25em] text-[#ff5e1a]">
                  0{index + 1} / 0{FEATURED_ITEMS.length} — {item.category}
                </span>

                {/* ── Animated Text Reveal Container (clip-path inset) ── */}
                <div
                  ref={(el) => {
                    titlePriceRefs.current[index] = el;
                  }}
                  data-testid={`menu-reveal-${item.id}`}
                  className="will-change-[clip-path,opacity]"
                  style={{
                    clipPath:
                      index === 0 || reducedMotion
                        ? "inset(0% 0% 0% 0%)"
                        : "inset(0% 0% 100% 0%)",
                  }}
                >
                  <h2
                    className="font-clash text-3xl sm:text-5xl md:text-7xl lg:text-8xl font-semibold uppercase leading-[0.92] tracking-tighter mt-3"
                    style={{ color: "var(--color-foreground)" }}
                  >
                    {item.name[locale]}
                  </h2>

                  <p className="font-satoshi text-sm sm:text-base md:text-lg text-ink-muted max-w-xl mt-6 leading-relaxed">
                    {item.description[locale]}
                  </p>

                  <div className="font-plex-mono text-lg sm:text-2xl text-foreground tracking-wider mt-6 font-medium">
                    {formatPrice(item.price, locale)}
                  </div>
                </div>

                {/* Minimalist Add to Cart CTA */}
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(item)}
                    aria-label={`${t.cart.addToCart} ${item.name[locale]}`}
                    className="group relative inline-flex items-center gap-3 font-plex-mono text-xs uppercase tracking-[0.2em] transition-all duration-300 py-3 px-6 rounded-full border border-white/20 hover:border-[#ff5e1a] backdrop-blur-sm cursor-pointer"
                    style={{
                      color: isAdded ? "#ff5e1a" : "var(--color-foreground)",
                      borderColor: isAdded ? "#ff5e1a" : undefined,
                    }}
                  >
                    <span>{isAdded ? "Ajouté au panier" : t.cart.addToCart}</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </button>
                </div>
              </div>

              {/* Floating Dish Image with Screen/Lighten Blend Mode */}
              <div
                ref={(el) => {
                  imageRefs.current[index] = el;
                }}
                data-testid={`menu-image-${item.id}`}
                className="relative z-10 pointer-events-none hidden md:flex items-center justify-center shrink-0 w-[380px] lg:w-[480px] xl:w-[560px] aspect-square filter will-change-transform"
              >
                <Image
                  src={item.image}
                  alt={item.name[locale]}
                  fill
                  sizes="(max-width: 1024px) 380px, (max-width: 1280px) 480px, 560px"
                  className="object-contain mix-blend-screen contrast-125 brightness-75"
                  style={{
                    maskImage:
                      "radial-gradient(circle at center, black 50%, transparent 80%)",
                    WebkitMaskImage:
                      "radial-gradient(circle at center, black 50%, transparent 80%)",
                  }}
                  priority={index === 0}
                />
              </div>
            </article>
          );
        })}
      </div>

      {/* ── Minimalist Bottom Progress Indicator ───────────────── */}
      <div className="pointer-events-none absolute bottom-8 left-8 right-8 z-30 flex items-center justify-between sm:left-16 sm:right-16">
        <span className="font-plex-mono text-xs tracking-widest text-ink-muted uppercase">
          Faites défiler
        </span>
        <span className="font-plex-mono text-xs tracking-widest text-ink-muted uppercase">
          {FEATURED_ITEMS.length} plats signature
        </span>
      </div>
    </section>
  );
}
