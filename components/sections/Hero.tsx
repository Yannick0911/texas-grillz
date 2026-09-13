"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import { BraiseTitle } from "@/components/sections/BraiseTitle";

export function Hero() {
  const { locale, t } = useLanguage();
  const title = locale === "fr" ? "LA BRAISE D'ABIDJAN" : "THE FIRE OF ABIDJAN";

  return (
    <section aria-label="Hero" className="flex min-h-screen flex-col items-center justify-center gap-6 text-center">
      <BraiseTitle text={title} />
      <p className="font-satoshi max-w-xl">{t.hero.tagline}</p>
      <a href="#catalogue" className="font-plex-mono text-accent-braise px-3 py-2">
        {t.hero.cta}
      </a>
    </section>
  );
}
