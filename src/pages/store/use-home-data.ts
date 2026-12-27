import { useEffect, useMemo, useState } from "react";
import { useIsMobile } from "@/hooks/use-mobile";
import { dashboardApi } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/utils";
import type { StoreBanner, StoreGroup, StoreProduct } from "@/templates/types";
import { readProductPage, toStoreGroup } from "./store-mappers";

/** Banner da config da empresa, como a API devolve. */
export interface BannerSource {
  id: string | number;
  type: string;
  /** "desktop", "mobile" ou "all". */
  platform: string;
  url: string;
  title?: string | null;
  description?: string | null;
  link?: string | null;
}

/** Banners do aparelho atual, no formato dos templates. */
export function useDeviceBanners(banners: BannerSource[]): StoreBanner[] {
  const device = useIsMobile() ? "mobile" : "desktop";
  return useMemo(
    () =>
      banners
        .filter(({ platform }) => platform === device || platform === "all")
        .map((banner) => ({
          id: String(banner.id),
          type: banner.type,
          mediaUrl: resolveMediaUrl(banner.url) || null,
          title: banner.title || null,
          description: banner.description || null,
          link: banner.link || null,
        })),
    [banners, device],
  );
}

/** Categorias, marcas e produtos da página inicial. */
export function useHomeCatalog() {
  const [categories, setCategories] = useState<StoreGroup[]>([]);
  const [brands, setBrands] = useState<StoreGroup[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);

  useEffect(() => {
    const report = (error: unknown) => console.error("Erro ao carregar dados da loja", error);

    dashboardApi
      .getPublicCategories()
      .then((res) => setCategories((res.data?.data ?? []).map(toStoreGroup)))
      .catch(report);
    dashboardApi
      .getPublicBrands()
      .then((res) => setBrands((res.data?.data ?? []).map(toStoreGroup)))
      .catch(report);
    dashboardApi
      .getProducts({ page: 1, limit: 50 })
      .then((res) => setProducts(readProductPage(res.data).products))
      .catch(report);
  }, []);

  return { categories, brands, products };
}
