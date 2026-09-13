"use client";

import type { ReactNode } from "react";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { CartProvider } from "@/lib/cart/CartContext";
import { AbidjanDispatchModal } from "@/components/order/AbidjanDispatchModal";
import { SmoothScroll } from "@/components/SmoothScroll";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <CartProvider>
        <SmoothScroll />
        {children}
        <AbidjanDispatchModal />
      </CartProvider>
    </LanguageProvider>
  );
}
