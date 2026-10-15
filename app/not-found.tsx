import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page introuvable — Texas GrillZ",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-6 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,69,0,0.14)_0%,transparent_65%)]"
      />
      <p className="relative font-plex-mono text-xs uppercase tracking-[0.3em] text-accent-braise">
        Erreur 404
      </p>
      <h1 className="relative mt-4 font-clash text-5xl font-semibold uppercase leading-[0.9] tracking-tighter text-foreground sm:text-7xl">
        Le foyer est éteint ici.
      </h1>
      <p className="relative mt-6 max-w-md font-satoshi text-base text-ink-muted">
        Cette page n&apos;existe pas ou a été déplacée. La braise, elle, vous attend sur l&apos;accueil.
      </p>
      <Link
        href="/"
        className="relative mt-10 inline-flex min-h-12 items-center gap-3 rounded-full bg-accent-braise px-8 font-plex-mono text-sm font-bold uppercase tracking-[0.2em] text-background"
      >
        Retour à l&apos;accueil
        <span aria-hidden="true">→</span>
      </Link>
    </main>
  );
}
