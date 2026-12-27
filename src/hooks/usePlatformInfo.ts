import { createContext, useContext, useEffect, useState } from "react";
import { dashboardApi } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/utils";

export interface PlatformInfo {
  /** Nome da empresa. */
  name: string | null;
  logoUrl: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  address: string | null;
}

/**
 * Dados já conhecidos da empresa (config salva ou pré-visualização). Com eles,
 * usePlatformInfo não busca na API.
 */
export const PlatformInfoContext = createContext<PlatformInfo | null>(null);

let cachedInfo: PlatformInfo | null = null;
let infoPromise: Promise<PlatformInfo | null> | null = null;

export const fetchPlatformInfo = async (): Promise<PlatformInfo | null> => {
  if (cachedInfo) return cachedInfo;
  if (!infoPromise) {
    infoPromise = dashboardApi
      .getPublicPlatformInfo()
      .then((response) => {
        const data = response.data?.data;
        const normalized: PlatformInfo = {
          name: data?.name || null,
          logoUrl: resolveMediaUrl(data?.logo?.url) || null,
          contactPhone: data?.contact_phone || null,
          contactEmail: data?.contact_email || null,
          address: data?.address || null,
        };
        cachedInfo = normalized;
        return normalized;
      })
      .catch(() => null)
      .finally(() => {
        infoPromise = null;
      });
  }
  return infoPromise;
};

export const usePlatformInfo = () => {
  const provided = useContext(PlatformInfoContext);
  const [info, setInfo] = useState<PlatformInfo | null>(cachedInfo);
  const [loading, setLoading] = useState(!cachedInfo);
  const hasProvided = provided !== null;

  useEffect(() => {
    if (hasProvided) return;
    let mounted = true;
    fetchPlatformInfo()
      .then((data) => {
        if (mounted && data) {
          setInfo(data);
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [hasProvided]);

  return provided ? { info: provided, loading: false } : { info, loading };
};
