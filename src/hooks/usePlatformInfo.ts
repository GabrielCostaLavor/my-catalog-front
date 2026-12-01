import { useEffect, useState } from "react";
import { dashboardApi } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/utils";

export interface PlatformInfo {
  logoUrl: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  address: string | null;
}

let cachedInfo: PlatformInfo | null = null;
let infoPromise: Promise<PlatformInfo | null> | null = null;

const fetchPlatformInfo = async (): Promise<PlatformInfo | null> => {
  if (cachedInfo) return cachedInfo;
  if (!infoPromise) {
    infoPromise = dashboardApi
      .getPublicPlatformInfo()
      .then((response) => {
        const data = response.data?.data;
        const normalized: PlatformInfo = {
          logoUrl: resolveMediaUrl(data?.logo?.url),
          contactPhone: data?.contact_phone || null,
          contactEmail: data?.contact_email || null,
          address: data?.address || null,
        };
        cachedInfo = normalized;
        return normalized;
      })
      .catch((error) => {
        return null;
      })
      .finally(() => {
        infoPromise = null;
      });
  }
  return infoPromise;
};

export const usePlatformInfo = () => {
  const [info, setInfo] = useState<PlatformInfo | null>(cachedInfo);
  const [loading, setLoading] = useState(!cachedInfo);

  useEffect(() => {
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
  }, []);

  return { info, loading };
};
