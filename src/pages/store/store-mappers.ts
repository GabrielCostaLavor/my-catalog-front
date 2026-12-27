import { resolveMediaUrl } from "@/lib/utils";
import type { IProduct } from "@/lib/types/api";
import type { StoreGroup, StoreProduct } from "@/templates/types";

/** Produto da API -> formato que os templates recebem. */
export function toStoreProduct(product: IProduct): StoreProduct {
  const attachments = product.product_attachements ?? [];
  const mainImage =
    attachments.find((a) => a.is_default)?.attachement?.media_url ??
    attachments[0]?.attachement?.media_url;

  return {
    id: product.id,
    slug: product.slug || product.id,
    name: product.name,
    description: product.description ?? null,
    price: Number(product.price) || 0,
    finalPrice: Number(product.special_price ?? product.price) || 0,
    image: resolveMediaUrl(mainImage),
    images: attachments.map((a) => resolveMediaUrl(a.attachement?.media_url)).filter(Boolean),
    brand: product.brand?.name ?? null,
    model: product.model?.name ?? null,
    categoryIds: (product.categories ?? [])
      .map((c) => c.category_id || c.category?.id)
      .filter(Boolean),
    categories: (product.categories ?? [])
      .filter((c) => c.category)
      .map((c) => ({ id: c.category.id, name: c.category.name })),
    tags: (product.tags ?? []).map((t) => ({ id: t.tag_id, name: t.tag?.name ?? "" })),
    characteristics: (product.characteristics ?? []).map((c) => ({
      id: c.id,
      name: c.characteristic?.name ?? "",
      value: c.value,
    })),
    options: Array.isArray(product.options) ? product.options : [],
    createdAt: product.created_at,
  };
}

interface ApiGroup {
  id: string;
  name: string;
  image?: string | null;
  _count?: { products?: number };
}

/** Categoria ou marca da API (rotas públicas) -> formato que os templates recebem. */
export const toStoreGroup = (group: ApiGroup): StoreGroup => ({
  id: group.id,
  name: group.name,
  image: resolveMediaUrl(group.image),
  count: group._count?.products ?? 0,
});

/**
 * Lista de produtos de uma resposta da API, paginada ({ items, total, maxPrice })
 * ou só com os itens.
 */
export function readProductPage(body: unknown) {
  const data = (body as { data?: unknown } | undefined)?.data ?? {};
  const page = data as { items?: IProduct[]; total?: number; maxPrice?: number };
  const items = page.items ?? (Array.isArray(data) ? (data as IProduct[]) : []);
  const products = items.map(toStoreProduct);
  return { products, total: page.total ?? products.length, maxPrice: page.maxPrice ?? 0 };
}
