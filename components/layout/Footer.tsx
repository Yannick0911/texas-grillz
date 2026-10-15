"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";

export function Footer({ demo = false }: { demo?: boolean }) {
  const { locale } = useLanguage();

  return (
    <footer className="relative z-10 border-t-2 border-t-accent-braise bg-background-alt px-6 pt-10 pb-16 font-satoshi text-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-clash text-2xl font-semibold uppercase tracking-tight">
            <span className="text-accent-braise">Texas</span> GrillZ
          </p>
          <p className="mt-2 text-ink-muted">
            {locale === "fr"
              ? "Lundi au dimanche : 11h00 – 00h00, service continu."
              : "Monday to Sunday: 11am – midnight, continuous service."}
          </p>
        </div>
        <nav aria-label="Réseaux sociaux" className="flex gap-2 font-plex-mono text-xs uppercase tracking-widest">
          <a
            href="https://www.instagram.com/texasgrillz/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center px-3 text-accent-braise hover:text-foreground transition-colors"
          >
            Instagram
          </a>
          <a
            href="https://www.facebook.com/p/Texas-GrillZ-100068946285002/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center px-3 text-accent-braise hover:text-foreground transition-colors"
          >
            Facebook
          </a>
        </nav>
      </div>
      {demo && (
        <p className="mx-auto mt-8 max-w-6xl border-t border-white/10 pt-4 font-plex-mono text-xs text-ink-muted">
          Maquette de démonstration. Contenus et visuels illustratifs.
        </p>
      )}
    </footer>
  );
}
