// Lu côté serveur uniquement. Toute valeur autre que "production" = maquette de démonstration.
export function isDemo(): boolean {
  return process.env.SITE_MODE !== "production";
}
