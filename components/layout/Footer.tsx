"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";

export function Footer() {
  const { locale } = useLanguage();

  return (
    <footer className="border-t-2 border-t-accent-braise bg-background-alt px-6 py-8 font-satoshi text-sm">
      <p className="text-foreground/70">
        {locale === "fr"
          ? "Lundi au Dimanche : 11h00 – 00h00 (Service continu). Nocturne Vendredi & Samedi jusqu'à 02h00."
          : "Monday to Sunday: 11am – midnight (continuous service). Late night Friday & Saturday until 2am."}
      </p>
      <nav aria-label="Réseaux sociaux" className="mt-4 flex gap-4 font-plex-mono text-xs">
        <a
          href="https://www.instagram.com/texasgrillz/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-3 py-2 text-accent-braise"
        >
          Instagram
        </a>
        <a
          href="https://www.facebook.com/p/Texas-GrillZ-100068946285002/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block px-3 py-2 text-accent-braise"
        >
          Facebook
        </a>
      </nav>
    </footer>
  );
}
