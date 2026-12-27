import { useEffect, useState } from "react";
import { dashboardApi } from "@/lib/api";
import { toStoreGroup } from "@/pages/store/store-mappers";
import type { StoreGroup } from "../types";

let request: Promise<StoreGroup[]> | null = null;

/** Categorias para o menu, que aparece em todas as páginas: buscadas uma vez por visita. */
export function useCategories(): StoreGroup[] {
  const [categories, setCategories] = useState<StoreGroup[]>([]);

  useEffect(() => {
    let active = true;
    request ??= dashboardApi.getPublicCategories().then((res) => (res.data?.data ?? []).map(toStoreGroup));
    request
      .then((found) => {
        if (active) setCategories(found);
      })
      .catch(() => {
        request = null;
      });
    return () => {
      active = false;
    };
  }, []);

  return categories;
}
