"use client";

import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { CartButton } from "@/components/order/CartButton";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function Header() {
  const { t } = useLanguage();

  return (
    <header className="fixed top-0 left-0 right-0 z-[9999] isolation-auto flex items-center justify-between px-6 py-3 backdrop-blur-md bg-[#0a0a09]/80 border-b border-white/5 transition-all duration-300">
      <Link href="/" className="flex items-center gap-3 group">
        <div className="relative h-10 w-10 sm:h-11 sm:w-11 flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
          <Image
            src="/images/brand/texas-grillz-emblem.png"
            alt="Texas Grillz Emblem Officiel"
            fill
            sizes="44px"
            className="object-contain mix-blend-screen"
            priority
          />
        </div>
        <Logo className="text-xl sm:text-2xl" />
      </Link>

      <nav className="flex items-center gap-4 sm:gap-6 font-plex-mono text-xs sm:text-sm tracking-wider uppercase">
        <a
          href="#catalogue"
          className="text-neutral-300 hover:text-white transition-colors py-1"
        >
          {t.nav.menu}
        </a>
        <a
          href="#succursales"
          className="text-neutral-300 hover:text-white transition-colors py-1"
        >
          {t.nav.succursales}
        </a>
        <div className="flex items-center gap-2 pl-2 border-l border-white/10">
          <LanguageToggle />
          <CartButton />
        </div>
      </nav>
    </header>
  );
}
