import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, LibraryBig } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { adminCatalogService } from "../services/catalog";
import { CATALOG_RESOURCES, type CatalogSummary } from "../types";
import { CompanyFilter, useCatalogCompanies, useCompanyFilter } from "./company-filter";
import { RESOURCES } from "./resources";

/** Totais do catálogo (de uma empresa ou de todas), com atalho para cada lista. */
export default function CatalogOverview() {
    const companies = useCatalogCompanies();
    const { companyId, setCompanyId } = useCompanyFilter();
    const [summary, setSummary] = useState<CatalogSummary | null>(null);

    useEffect(() => {
        let ativo = true;
        setSummary(null);
        adminCatalogService
            .summary(companyId)
            .then((data) => ativo && setSummary(data))
            .catch(() => ativo && setSummary(null));
        return () => {
            ativo = false;
        };
    }, [companyId]);

    const selected = companies.find((c) => c.id === companyId);
    const query = companyId ? `?companyId=${companyId}` : "";

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50">
                        <LibraryBig className="size-5 text-blue-600" aria-hidden />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Catálogo</h1>
                        <p className="mt-0.5 text-sm text-gray-500">
                            {companyId
                                ? `Cadastros de ${selected?.name ?? `Empresa #${companyId}`}`
                                : companies.length === 1
                                  ? "Cadastros da única empresa"
                                  : companies.length > 1
                                    ? `Cadastros de todas as ${companies.length} empresas`
                                    : "Cadastros de todas as empresas"}
                        </p>
                    </div>
                </div>
                <CompanyFilter companies={companies} companyId={companyId} onChange={setCompanyId} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {CATALOG_RESOURCES.map((resource) => {
                    const config = RESOURCES[resource];
                    const Icon = config.icon;
                    return (
                        <Link
                            key={resource}
                            to={`/admin/dashboard/catalog/${resource}${query}`}
                            aria-label={`${config.title}: ${summary?.[resource] ?? "carregando"}`}
                            className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-100 hover:shadow-md"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex size-11 items-center justify-center rounded-xl bg-gray-50 transition-colors group-hover:bg-blue-50">
                                    <Icon className="size-5 text-gray-500 group-hover:text-blue-600" aria-hidden />
                                </div>
                                <ArrowRight
                                    className="size-4 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-500"
                                    aria-hidden
                                />
                            </div>
                            <div className="mt-4">
                                {summary ? (
                                    <p className="text-2xl font-bold tabular-nums text-gray-900">{summary[resource]}</p>
                                ) : (
                                    <Skeleton className="h-8 w-16" />
                                )}
                                <p className="mt-1 text-sm text-gray-500">{config.title}</p>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
