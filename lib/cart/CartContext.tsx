"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { getMenuItemById, type PriceVariant } from "@/lib/data/menu";

export interface CartLine {
  itemId: string;
  variantLabel?: string;
  quantity: number;
}

interface CartContextValue {
  lines: CartLine[];
  selectedSuccursaleId: string | null;
  isCartModalOpen: boolean;
  addItem: (itemId: string, variantLabel?: string) => void;
  removeItem: (itemId: string, variantLabel?: string) => void;
  updateQuantity: (itemId: string, quantity: number, variantLabel?: string) => void;
  clearCart: () => void;
  setSuccursale: (id: string) => void;
  openCartModal: () => void;
  closeCartModal: () => void;
  totalPrice: () => number;
  totalQuantity: () => number;
}

const CartContext = createContext<CartContextValue | null>(null);

function isSameLine(line: CartLine, itemId: string, variantLabel?: string): boolean {
  return line.itemId === itemId && line.variantLabel === variantLabel;
}

function unitPriceOf(itemId: string, variantLabel?: string): number {
  const item = getMenuItemById(itemId);
  if (!item || item.price === undefined) return 0;
  if (typeof item.price === "number") return item.price;
  const variant = (item.price as PriceVariant[]).find((v) => v.label.fr === variantLabel);
  return variant?.price ?? 0;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [selectedSuccursaleId, setSelectedSuccursaleId] = useState<string | null>(null);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);

  const addItem = (itemId: string, variantLabel?: string) => {
    setLines((previous) => {
      const existing = previous.find((line) => isSameLine(line, itemId, variantLabel));
      if (existing) {
        return previous.map((line) =>
          isSameLine(line, itemId, variantLabel) ? { ...line, quantity: line.quantity + 1 } : line
        );
      }
      return [...previous, { itemId, variantLabel, quantity: 1 }];
    });
  };

  const removeItem = (itemId: string, variantLabel?: string) => {
    setLines((previous) => previous.filter((line) => !isSameLine(line, itemId, variantLabel)));
  };

  const updateQuantity = (itemId: string, quantity: number, variantLabel?: string) => {
    setLines((previous) => {
      if (quantity <= 0) {
        return previous.filter((line) => !isSameLine(line, itemId, variantLabel));
      }
      return previous.map((line) =>
        isSameLine(line, itemId, variantLabel) ? { ...line, quantity } : line
      );
    });
  };

  const clearCart = () => setLines([]);
  const setSuccursale = (id: string) => setSelectedSuccursaleId(id);
  const openCartModal = () => setIsCartModalOpen(true);
  const closeCartModal = () => setIsCartModalOpen(false);

  const totalPrice = () =>
    lines.reduce((sum, line) => sum + unitPriceOf(line.itemId, line.variantLabel) * line.quantity, 0);

  const totalQuantity = () => lines.reduce((sum, line) => sum + line.quantity, 0);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      selectedSuccursaleId,
      isCartModalOpen,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      setSuccursale,
      openCartModal,
      closeCartModal,
      totalPrice,
      totalQuantity,
    }),
    [lines, selectedSuccursaleId, isCartModalOpen]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
