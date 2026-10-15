// Langage de mouvement (règle 40) : toute animation GSAP puise ici ses durées, courbes et inerties.
export const DUREE = {
  eclair: 0.2,
  court: 0.4,
  moyen: 0.6,
  appuye: 0.85,
  long: 1.5,
  respiration: 2.8,
} as const;

export const COURBE = {
  entree: "power3.out",
  douce: "power2.out",
  bascule: "power2.inOut",
  ejection: "power4.in",
  impact: "back.out(1.2)",
  chute: "bounce.out",
  lineaire: "none",
  respiration: "sine.inOut",
} as const;

/** Scrub ScrollTrigger (secondes de rattrapage) : court et réactif, sauf le hero, plus lourd. */
export const INERTIE = {
  lourde: 1.8,
  moyenne: 1.2,
  vive: 0.8,
} as const;
