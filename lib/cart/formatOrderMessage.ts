import { getMenuItemById, type PriceVariant } from "@/lib/data/menu";
import type { Succursale } from "@/lib/data/succursales";
import type { CartLine } from "./CartContext";

export interface CustomerInfo {
  name: string;
  phone: string;
  deliveryLocation: string;
}

const NOT_PROVIDED = "Non renseigné — à préciser sur WhatsApp";

function unitPriceOf(itemId: string, variantLabel?: string): number {
  const item = getMenuItemById(itemId);
  if (!item || item.price === undefined) return 0;
  if (typeof item.price === "number") return item.price;
  const variant = (item.price as PriceVariant[]).find((v) => v.label.fr === variantLabel);
  return variant?.price ?? 0;
}

function formatFcfa(amount: number): string {
  return `${amount.toLocaleString("fr-FR")} FCFA`;
}

export function formatOrderMessage(
  lines: CartLine[],
  succursale: Succursale,
  customer: CustomerInfo
): string {
  const itemsText = lines
    .map((line) => {
      const item = getMenuItemById(line.itemId);
      const name = item ? item.name.fr : line.itemId;
      const variant = line.variantLabel ? ` (${line.variantLabel})` : "";
      const unitPrice = unitPriceOf(line.itemId, line.variantLabel);
      return `• ${line.quantity}x ${name}${variant} (${formatFcfa(unitPrice * line.quantity)})`;
    })
    .join("\n");

  const total = lines.reduce(
    (sum, line) => sum + unitPriceOf(line.itemId, line.variantLabel) * line.quantity,
    0
  );

  return [
    `🔥 *NOUVELLE COMMANDE TEXAS GRILLZ - SUCCURSALE ${succursale.name.toUpperCase()}* 🔥`,
    "----------------------------------------",
    `👤 *Client* : ${customer.name || NOT_PROVIDED}`,
    `📞 *Téléphone* : ${customer.phone || NOT_PROVIDED}`,
    `📍 *Lieu de livraison* : ${customer.deliveryLocation || NOT_PROVIDED}`,
    "",
    "📋 *RÉCAPITULATIF DU PANIER* :",
    itemsText,
    "",
    `💰 *TOTAL COMMANDE* : ${formatFcfa(total)}`,
    "💳 *Mode de Règlement* : Wave / Mobile Money à la livraison",
    "----------------------------------------",
    "⚡ *Commande transmise depuis le site officiel Texas GrillZ*",
  ].join("\n");
}
