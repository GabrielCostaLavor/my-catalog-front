import type { StoreProduct } from "./types";

/** Valor de uma característica do produto pelo nome, ou "" se ele não tem. */
export const getCharacteristic = (product: StoreProduct, name: string) =>
  product.characteristics.find((c) => c.name.toLowerCase() === name.toLowerCase())?.value || "";

/** "R$ 45.900,00", ou "Sob consulta" para produto sem preço. */
export const formatPrice = (value: number) =>
  value
    ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)
    : "Sob consulta";

/** Opcional que o painel usa para marcar o produto como destaque. */
const FEATURED_OPTION = "featured";

export const isFeatured = (product: StoreProduct) => product.options.includes(FEATURED_OPTION);

/** Opcionais para exibir, sem a marca de destaque. */
export const visibleOptions = (product: StoreProduct) =>
  product.options.filter((option) => option !== FEATURED_OPTION);

/** Os marcados como destaque ou, se não há nenhum, os mais recentes. */
export function getFeatured(products: StoreProduct[], limit: number) {
  const featured = products.filter(isFeatured);
  return (featured.length > 0 ? featured : products).slice(0, limit);
}

const NEW_PRODUCT_DAYS = 30;

export const isNew = (product: StoreProduct) =>
  Date.now() - new Date(product.createdAt).getTime() < NEW_PRODUCT_DAYS * 24 * 60 * 60 * 1000;

/** Desconto em %, ou 0 se não há preço promocional. */
export const discountPercent = ({ price, finalPrice }: StoreProduct) =>
  price > finalPrice && finalPrice > 0 ? Math.round((1 - finalPrice / price) * 100) : 0;
