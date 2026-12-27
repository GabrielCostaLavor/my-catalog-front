import type { CartItem } from "@/shared/contexts/cart-context";
import { formatPrice } from "../helpers";

/** Lista de produtos do pedido, para o painel e o WhatsApp. */
export function describeCart(items: CartItem[], totalPrice: number): string {
  const lines = items.map(
    ({ name, quantity, price }) =>
      `- ${name} (qtd: ${quantity}) - ${price ? formatPrice(price * quantity) : "Sob consulta"}`,
  );
  return `*Produtos:*\n${lines.join("\n")}\n\n*Total: ${formatPrice(totalPrice)}*`;
}
