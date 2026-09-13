interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <span className={`font-clash text-2xl font-semibold tracking-tight ${className ?? ""}`}>
      <span className="text-accent-braise">TEXAS</span>{" "}
      <span className="text-foreground">GRILLZ</span>
    </span>
  );
}
