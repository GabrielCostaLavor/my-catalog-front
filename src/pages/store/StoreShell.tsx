import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { Outlet } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlatformInfoContext, type PlatformInfo } from "@/hooks/usePlatformInfo";
import { resolveMediaUrl } from "@/lib/utils";
import { CartProvider } from "@/shared/contexts/cart-context";
import { useCompany } from "@/shared/contexts/company-context";
import { FIXED_COMPANY_SLUG, type PublicCompany } from "@/shared/lib/public-company";
import { loadTemplate, type LoadedTemplate } from "@/templates";
import type { StoreTemplate } from "@/templates/types";

const StoreTemplateContext = createContext<StoreTemplate | null>(null);

/** Template da empresa deste front. Só funciona nas rotas dentro de <StoreShell>. */
export function useStoreTemplate(): StoreTemplate {
  const template = useContext(StoreTemplateContext);
  if (!template) throw new Error("useStoreTemplate precisa estar dentro de <StoreShell>.");
  return template;
}

/**
 * Entrega o template e liga as cores dele. O atributo fica no <html>, e não em
 * volta da página, porque menus e janelas são criados direto no <body>.
 */
export function StoreTemplateProvider({ loaded, children }: { loaded: LoadedTemplate; children: ReactNode }) {
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    dataset.template = loaded.name;
    return () => {
      delete dataset.template;
    };
  }, [loaded.name]);

  return (
    <StoreTemplateContext.Provider value={loaded.template}>{children}</StoreTemplateContext.Provider>
  );
}

const toPlatformInfo = ({ name, logo_url, platform_settings }: PublicCompany): PlatformInfo => ({
  name,
  logoUrl: resolveMediaUrl(logo_url) || null,
  contactPhone: platform_settings?.contact_phone || null,
  contactEmail: platform_settings?.contact_email || null,
  address: platform_settings?.address || null,
});

/** Só aparece se demorar, para não piscar em toda abertura. */
const StoreLoading = () => (
  <div className="flex min-h-screen items-center justify-center bg-background">
    <div className="animate-in fade-in delay-500 duration-300 fill-mode-both">
      <Loader2 className="size-6 animate-spin text-muted-foreground" aria-label="Carregando" />
    </div>
  </div>
);

const StoreUnavailable = ({ notFound }: { notFound: boolean }) => (
  <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
    <h1 className="text-2xl font-bold">
      {notFound ? "Loja não encontrada" : "Não foi possível carregar a loja"}
    </h1>
    <p className="text-muted-foreground">
      {notFound ? "Esta loja não existe ou está desativada." : "Verifique sua conexão e tente de novo."}
    </p>
    {!notFound && <Button onClick={() => window.location.reload()}>Tentar novamente</Button>}
  </main>
);

/**
 * Rota-mãe da vitrine: espera a empresa, baixa só o template do tema dela e o
 * entrega às páginas. Até lá a tela é neutra, para não piscar outro visual.
 */
export default function StoreShell() {
  const { company, status } = useCompany();
  const [template, setTemplate] = useState<LoadedTemplate | null>(null);
  const [failed, setFailed] = useState(false);

  const companyMissing = status !== "loading" && !company;

  useEffect(() => {
    if (companyMissing) {
      console.error(`[vitrine] Sem empresa para o slug "${FIXED_COMPANY_SLUG}" (VITE_COMPANY_SLUG): ${status}.`);
      return;
    }
    if (status === "loading") return;

    let active = true;
    loadTemplate(company?.theme)
      .then((loaded) => {
        if (active) setTemplate(loaded);
      })
      .catch((error) => {
        console.error("[vitrine] Erro ao carregar o template", error);
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [company?.theme, companyMissing, status]);

  const platformInfo = useMemo(() => company && toPlatformInfo(company), [company]);

  if (companyMissing || failed) {
    return <StoreUnavailable notFound={companyMissing && status === "not-found"} />;
  }
  if (!template) return <StoreLoading />;

  return (
    <StoreTemplateProvider loaded={template}>
      <PlatformInfoContext.Provider value={platformInfo}>
        {/* Se o slug passar a ser de outra empresa, as páginas buscam tudo de novo. */}
        <CartProvider key={company?.id} storageKey={`store_cart:${company?.id ?? "default"}`}>
          <Outlet />
        </CartProvider>
      </PlatformInfoContext.Provider>
    </StoreTemplateProvider>
  );
}
