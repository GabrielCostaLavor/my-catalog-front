import { useEffect, useMemo, useState } from "react";
import { MemoryRouter } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { fetchPlatformInfo, PlatformInfoContext, type PlatformInfo } from "@/hooks/usePlatformInfo";
import { resolveMediaUrl } from "@/lib/utils";
import { CartProvider } from "@/shared/contexts/cart-context";
import { PREVIEW_CONFIG, PREVIEW_READY, type PreviewConfig } from "@/shared/lib/store-preview";
import { loadTemplate, type LoadedTemplate } from "@/templates";
import { StoreTemplateProvider } from "./StoreShell";
import { useDeviceBanners, useHomeCatalog } from "./use-home-data";

const NO_BANNERS: PreviewConfig["banners"] = [];

const PreviewHome = ({ loaded, config }: { loaded: LoadedTemplate; config: PreviewConfig }) => {
  const { Home } = loaded.template;
  const banners = useDeviceBanners(config.banners ?? NO_BANNERS);
  const catalog = useHomeCatalog();
  return <Home banners={banners} {...catalog} />;
};

/**
 * Página inicial da loja com a config que ainda está sendo editada. Abre no
 * iframe da tela de configurações, com os produtos reais da empresa, e não
 * navega, não salva carrinho e não conta visita.
 */
export default function StorePreview() {
  const [config, setConfig] = useState<PreviewConfig | null>(null);
  const [loaded, setLoaded] = useState<LoadedTemplate | null>(null);
  const [info, setInfo] = useState<PlatformInfo | null>(null);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      if (event.data?.type === PREVIEW_CONFIG) setConfig(event.data.config);
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    void fetchPlatformInfo().then(setInfo);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    // Links e formulários ficam parados; setas do banner e menus funcionam.
    const block = (event: Event) => {
      if (event.type === "submit" || (event.target as Element).closest("a")) event.preventDefault();
    };
    document.addEventListener("click", block, true);
    document.addEventListener("submit", block, true);
    return () => {
      document.removeEventListener("click", block, true);
      document.removeEventListener("submit", block, true);
    };
  }, []);

  const theme = config?.theme;
  useEffect(() => {
    if (!theme) return;
    let active = true;
    void loadTemplate(theme).then((next) => {
      if (active) setLoaded(next);
    });
    return () => {
      active = false;
    };
  }, [theme]);

  const logoUrl = resolveMediaUrl(config?.logo_url) || null;
  const platformInfo = useMemo<PlatformInfo>(
    () => ({
      name: info?.name ?? null,
      contactPhone: info?.contactPhone ?? null,
      contactEmail: info?.contactEmail ?? null,
      address: info?.address ?? null,
      logoUrl,
    }),
    [info, logoUrl],
  );

  if (!config || !loaded) return null;

  return (
    <MemoryRouter>
      <TooltipProvider>
        <StoreTemplateProvider loaded={loaded}>
          <PlatformInfoContext.Provider value={platformInfo}>
            <CartProvider storageKey={null}>
              <PreviewHome key={loaded.name} loaded={loaded} config={config} />
            </CartProvider>
          </PlatformInfoContext.Provider>
        </StoreTemplateProvider>
      </TooltipProvider>
    </MemoryRouter>
  );
}
