// Cible absente ou mal formée → null : l'appelant affiche alors le message de démo,
// jamais un lien sans destinataire.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function phoneDigits(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const digits = phone.trim().replace(/[\s.\-()]/g, "").replace(/^\+/, "");
  return /^\d{8,15}$/.test(digits) ? digits : null;
}

export function waHref(phone: string | null | undefined, text?: string): string | null {
  const digits = phoneDigits(phone);
  if (!digits) return null;
  return text ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : `https://wa.me/${digits}`;
}

export function telHref(phone: string | null | undefined): string | null {
  const digits = phoneDigits(phone);
  return digits ? `tel:+${digits}` : null;
}

export function mailtoHref(
  email: string | null | undefined,
  subject?: string,
  body?: string
): string | null {
  if (!email || !EMAIL_PATTERN.test(email)) return null;
  const params = [
    subject ? `subject=${encodeURIComponent(subject)}` : null,
    body ? `body=${encodeURIComponent(body)}` : null,
  ].filter(Boolean);
  return params.length ? `mailto:${email}?${params.join("&")}` : `mailto:${email}`;
}
