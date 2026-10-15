// Signal de démonstration (P8). Rendu par le layout seulement si isDemo() ; la ligne complète
// est dans le pied de page. Coin bas gauche : ne recouvre jamais le CTA du hero à 390 px.
export function DemoNotice() {
  return (
    <p
      role="note"
      title="Maquette de démonstration. Contenus et visuels illustratifs."
      className="pointer-events-none fixed bottom-3 left-3 z-40 rounded-full border border-white/15 bg-background/90 px-3 py-1.5 font-plex-mono text-xs uppercase tracking-wider text-ink-muted"
    >
      Maquette de démonstration
    </p>
  );
}
