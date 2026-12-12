import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Pagination, SearchBar, TableCard, thClass } from "@/domains/dashboard/company/components/list-parts";
import { initials } from "@/domains/dashboard/company/format";
import { adminCatalogService } from "../services/catalog";
import type { CatalogPage, CatalogResource, CatalogRowMap } from "../types";
import { CompanyFilter, useCatalogCompanies, useCompanyFilter } from "./company-filter";
import { RESOURCES, type Column } from "./resources";

interface Props<R extends CatalogResource> {
    resource: R;
}

type AnyRow = CatalogRowMap[CatalogResource];

const companyColumn: Column<AnyRow> = {
    header: "Empresa",
    cell: (row) => (
        <Link
            to={`/admin/dashboard/companies/${row.companyId}`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-2 text-sm text-gray-700 hover:text-blue-600"
        >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-violet-500 text-[10px] font-bold text-white">
                {initials(row.companyName)}
            </span>
            <span className="truncate">{row.companyName ?? `#${row.companyId}`}</span>
        </Link>
    ),
};

/**
 * Lista de um cadastro do catálogo (produtos, tags...) de todas as empresas,
 * com filtro por empresa, busca e paginação. Só leitura: a edição continua no
 * painel de cada empresa.
 */
export default function CatalogContent<R extends CatalogResource>({ resource }: Props<R>) {
    const config = RESOURCES[resource];
    const companies = useCatalogCompanies();
    const { companyId, setCompanyId } = useCompanyFilter();
    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [data, setData] = useState<CatalogPage<CatalogRowMap[R]>>({ items: [], count: 0, hasMore: false });
    const [loading, setLoading] = useState(true);

    // Trocar de empresa volta para a primeira página.
    useEffect(() => setPage(1), [companyId]);

    useEffect(() => {
        let ativo = true;
        setLoading(true);
        adminCatalogService
            .list(resource, { companyId, searchParam: search || undefined, pageNumber: page })
            .then((res) => ativo && setData(res))
            .catch((err: Error) => {
                if (!ativo) return;
                setData({ items: [], count: 0, hasMore: false });
                toast.error(err.message || `Erro ao listar ${config.title.toLowerCase()}.`);
            })
            .finally(() => ativo && setLoading(false));
        return () => {
            ativo = false;
        };
    }, [resource, companyId, search, page, config.title]);

    const selected = companies.find((c) => c.id === companyId);
    const columns = (companyId ? config.columns : [companyColumn, ...config.columns]) as Column<CatalogRowMap[R]>[];
    const subtitle = companyId
        ? `${data.count} ${config.noun}${data.count !== 1 ? "s" : ""} de ${selected?.name ?? `Empresa #${companyId}`}`
        : `${data.count} ${config.noun}${data.count !== 1 ? "s" : ""} em todas as empresas`;
    const Icon = config.icon;

    return (
        <div className="flex h-full flex-col gap-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50">
                        <Icon className="size-5 text-blue-600" aria-hidden />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">{config.title}</h1>
                        <p className="mt-0.5 text-sm text-gray-500" data-testid="catalog-count">
                            {subtitle}
                        </p>
                    </div>
                </div>
                <CompanyFilter companies={companies} companyId={companyId} onChange={setCompanyId} />
            </div>

            <SearchBar
                value={searchInput}
                placeholder={config.searchPlaceholder}
                onChange={setSearchInput}
                onSubmit={() => {
                    setPage(1);
                    setSearch(searchInput.trim());
                }}
            />

            <TableCard
                loading={loading}
                empty={data.items.length === 0}
                emptyIcon={<Icon className="size-7" />}
                emptyTitle={
                    config.feminine
                        ? `Nenhuma ${config.noun} encontrada`
                        : `Nenhum ${config.noun} encontrado`
                }
                emptyHint={companyId ? "Esta empresa ainda não cadastrou nada aqui." : "Nenhuma empresa cadastrou nada aqui."}
                footer={
                    <Pagination
                        shown={data.items.length}
                        count={data.count}
                        noun={config.noun}
                        page={page}
                        hasMore={data.hasMore}
                        onPage={setPage}
                    />
                }
            >
                <table className="w-full min-w-[720px] border-collapse text-left">
                    <thead>
                        <tr className="border-b border-gray-100 bg-gray-50/60">
                            {columns.map((col) => (
                                <th key={col.header} scope="col" className={thClass}>
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {data.items.map((row) => (
                            <tr key={row.id} className="transition-colors hover:bg-gray-50/70">
                                {columns.map((col) => (
                                    <td key={col.header} className="px-5 py-3.5 align-middle">
                                        {col.cell(row)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </TableCard>
        </div>
    );
}
