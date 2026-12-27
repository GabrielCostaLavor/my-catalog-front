import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
    getSavedCompany,
    refreshPublicCompany,
    type PublicCompany,
} from "@/shared/lib/public-company";

type CompanyStatus = "loading" | "ready" | "not-found" | "error";

interface CompanyContextValue {
    /** Empresa dona do site, buscada pelo slug. null enquanto carrega ou se não achou. */
    company: PublicCompany | null;
    companyId: number | null;
    status: CompanyStatus;
    /** Busca a empresa de novo. */
    refresh: () => Promise<void>;
}

const CompanyContext = createContext<CompanyContextValue | null>(null);

/**
 * Empresa do site, global. No primeiro acesso espera a API; nos seguintes já
 * começa com a config do localStorage e a atualiza em segundo plano, para uma
 * troca de tema ou logo aparecer no próximo carregamento.
 */
export function CompanyProvider({ children }: { children: ReactNode }) {
    const [company, setCompany] = useState<PublicCompany | null>(getSavedCompany);
    const [status, setStatus] = useState<CompanyStatus>(() => (getSavedCompany() ? "ready" : "loading"));

    const refresh = useCallback(async () => {
        try {
            const found = await refreshPublicCompany();
            setCompany(found);
            setStatus(found ? "ready" : "not-found");
        } catch {
            // API fora do ar: continua com a config salva, se houver.
            setStatus((current) => (current === "ready" ? current : "error"));
        }
    }, []);

    useEffect(() => {
        void refresh();
    }, [refresh]);

    const value = useMemo<CompanyContextValue>(
        () => ({
            company,
            companyId: company?.id ?? null,
            status,
            refresh,
        }),
        [company, status, refresh],
    );

    return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>;
}

export function useCompany(): CompanyContextValue {
    const ctx = useContext(CompanyContext);
    if (!ctx) throw new Error("useCompany precisa estar dentro de <CompanyProvider>.");
    return ctx;
}
