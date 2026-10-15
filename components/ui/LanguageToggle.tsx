"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";

export function LanguageToggle() {
  const { locale, toggleLocale } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label="Changer de langue / Change language"
      className="inline-flex h-11 min-w-11 items-center justify-center font-plex-mono text-sm"
    >
      {locale === "fr" ? "EN" : "FR"}
    </button>
  );
}
