import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
    getStoredCompanySlug,
    resolvePublicCompany,
    type PublicCompany,
} from "@/shared/lib/public-company";

type CompanyStatus = "loading" | "ready" | "not-found" | "error";

interface CompanyContextValue {
    /** Empresa dona do site, buscada pelo slug. null enquanto carrega ou se não achou. */
    company: PublicCompany | null;
    /** Slug salvo no localStorage (vem da busca pela URL). */
    slug: string | null;
    companyId: number | null;
    status: CompanyStatus;
    /** Busca a empresa de novo (pela URL e depois pelo slug). */
    refresh: () => Promise<void>;
}

const CompanyContext = createContext<CompanyContextValue | null>(null);

/**
 * Empresa do site, global: ao abrir qualquer página, acha a empresa pela URL
 * (só a origem), salva o slug no localStorage e guarda os dados da empresa,
 * buscados pelo slug, neste estado para todas as telas reaproveitarem.
 */
export function CompanyProvider({ children }: { children: ReactNode }) {
    const [company, setCompany] = useState<PublicCompany | null>(null);
    const [slug, setSlug] = useState<string | null>(() => getStoredCompanySlug());
    const [status, setStatus] = useState<CompanyStatus>("loading");

    const load = useCallback(async (force: boolean) => {
        setStatus("loading");
        try {
            const found = await resolvePublicCompany(force);
            setCompany(found);
            setSlug(getStoredCompanySlug());
            setStatus(found ? "ready" : "not-found");
        } catch {
            setCompany(null);
            setStatus("error");
        }
    }, []);

    useEffect(() => {
        void load(false);
    }, [load]);

    const value = useMemo<CompanyContextValue>(
        () => ({
            company,
            slug,
            companyId: company?.id ?? null,
            status,
            refresh: () => load(true),
        }),
        [company, slug, status, load],
    );

    return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>;
}

export function useCompany(): CompanyContextValue {
    const ctx = useContext(CompanyContext);
    if (!ctx) throw new Error("useCompany precisa estar dentro de <CompanyProvider>.");
    return ctx;
}
