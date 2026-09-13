"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import { BraiseTitle } from "@/components/sections/BraiseTitle";
import { FloatingAccent } from "@/components/ui/FloatingAccent";

export function Hero() {
  const { locale, t } = useLanguage();
  const title = locale === "fr" ? "LA BRAISE D'ABIDJAN" : "THE FIRE OF ABIDJAN";

  return (
    <section
      aria-label="Hero"
      className="relative flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden text-center"
    >
      <FloatingAccent
        speed={0.2}
        className="left-[8%] top-[15%] h-56 w-56 rounded-full bg-[radial-gradient(circle,var(--color-accent-braise)_0%,transparent_70%)] opacity-20 blur-3xl"
      />
      <FloatingAccent
        speed={-0.15}
        className="right-[10%] top-[55%] h-72 w-72 rounded-full bg-[radial-gradient(circle,var(--color-accent-gold)_0%,transparent_70%)] opacity-15 blur-3xl"
      />
      <BraiseTitle text={title} />
      <p className="font-satoshi max-w-xl">{t.hero.tagline}</p>
      <a href="#catalogue" className="font-plex-mono text-accent-braise px-3 py-2">
        {t.hero.cta}
      </a>
    </section>
  );
}
