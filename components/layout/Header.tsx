"use client";

import { Logo } from "@/components/Logo";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { CartButton } from "@/components/order/CartButton";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function Header() {
  const { t } = useLanguage();

  return (
    <header className="flex items-center justify-between border-b border-border bg-background-alt px-6 py-4">
      <Logo />
      <nav className="flex items-center gap-4 font-plex-mono text-sm">
        <a href="#catalogue" className="px-2 py-2">{t.nav.menu}</a>
        <a href="#succursales" className="px-2 py-2">{t.nav.succursales}</a>
        <LanguageToggle />
        <CartButton />
      </nav>
    </header>
  );
}
