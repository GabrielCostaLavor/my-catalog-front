import type { ReactNode } from "react";
import { Box, Layers, ListChecks, Package, Shapes, Tag } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { formatCurrency } from "@/domains/dashboard/company/format";
import type { CatalogResource, CatalogRowMap } from "../types";

export interface Column<T> {
    header: string;
    cell: (row: T) => ReactNode;
    className?: string;
}

export interface ResourceConfig<R extends CatalogResource> {
    title: string;
    /** Usado na paginação: "3 de 10 {noun}s". */
    noun: string;
    /** Concordância do texto de lista vazia ("Nenhuma tag encontrada"). */
    feminine: boolean;
    icon: LucideIcon;
    searchPlaceholder: string;
    columns: Column<CatalogRowMap[R]>[];
}

const muted = (text: ReactNode) => <span className="text-gray-400">{text}</span>;

const Chips = ({ values, empty = "—" }: { values: string[]; empty?: string }) =>
    values.length === 0 ? (
        muted(empty)
    ) : (
        <div className="flex max-w-xs flex-wrap gap-1">
            {values.slice(0, 4).map((v) => (
                <span
                    key={v}
                    className="rounded-full border border-blue-100 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700"
                >
                    {v}
                </span>
            ))}
            {values.length > 4 && (
                <span className="px-1 text-[11px] font-medium text-gray-400">+{values.length - 4}</span>
            )}
        </div>
    );

const Name = ({ name, sub }: { name: string; sub?: string | null }) => (
    <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-gray-900">{name}</p>
        {sub && <p className="mt-0.5 truncate text-xs text-gray-400">{sub}</p>}
    </div>
);

const Count = ({ value }: { value: number }) => (
    <span className="tabular-nums text-sm text-gray-700">{value}</span>
);

export const RESOURCES: { [R in CatalogResource]: ResourceConfig<R> } = {
    products: {
        title: "Produtos",
        noun: "produto",
        feminine: false,
        icon: Package,
        searchPlaceholder: "Buscar produto por nome...",
        columns: [
            {
                header: "Produto",
                cell: (p) => (
                    <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
                            {p.image ? (
                                <img src={p.image} alt="" className="size-full object-cover" loading="lazy" />
                            ) : (
                                <Package className="size-4 text-gray-400" aria-hidden />
                            )}
                        </div>
                        <Name name={p.name} sub={p.slug} />
                    </div>
                ),
            },
            {
                header: "Preço",
                cell: (p) => (
                    <span className="whitespace-nowrap text-sm font-medium tabular-nums text-gray-900">
                        {formatCurrency(p.price)}
                    </span>
                ),
            },
            {
                header: "Marca / Modelo",
                cell: (p) => (
                    <span className="text-sm text-gray-700">
                        {[p.brand, p.model].filter(Boolean).join(" · ") || muted("—")}
                    </span>
                ),
            },
            { header: "Tags", cell: (p) => <Chips values={p.tags} /> },
        ],
    },
    categories: {
        title: "Categorias",
        noun: "categoria",
        feminine: true,
        icon: Layers,
        searchPlaceholder: "Buscar categoria por nome...",
        columns: [
            { header: "Categoria", cell: (c) => <Name name={c.name} sub={c.description ?? c.slug} /> },
            { header: "Marcas", cell: (c) => <Chips values={c.brands} /> },
            { header: "Produtos", cell: (c) => <Count value={c.products} /> },
        ],
    },
    brands: {
        title: "Marcas",
        noun: "marca",
        feminine: true,
        icon: Shapes,
        searchPlaceholder: "Buscar marca por nome...",
        columns: [
            { header: "Marca", cell: (b) => <Name name={b.name} sub={b.slug} /> },
            { header: "Categorias", cell: (b) => <Chips values={b.categories} /> },
            { header: "Modelos", cell: (b) => <Count value={b.models} /> },
        ],
    },
    models: {
        title: "Modelos",
        noun: "modelo",
        feminine: false,
        icon: Box,
        searchPlaceholder: "Buscar modelo por nome...",
        columns: [
            { header: "Modelo", cell: (m) => <Name name={m.name} sub={m.slug} /> },
            { header: "Marca", cell: (m) => <span className="text-sm text-gray-700">{m.brand ?? muted("—")}</span> },
            { header: "Produtos", cell: (m) => <Count value={m.products} /> },
        ],
    },
    tags: {
        title: "Tags",
        noun: "tag",
        feminine: true,
        icon: Tag,
        searchPlaceholder: "Buscar tag por nome...",
        columns: [
            { header: "Tag", cell: (t) => <Name name={t.name} /> },
            { header: "Produtos", cell: (t) => <Count value={t.products} /> },
        ],
    },
    characteristics: {
        title: "Características",
        noun: "característica",
        feminine: true,
        icon: ListChecks,
        searchPlaceholder: "Buscar característica por nome...",
        columns: [
            { header: "Característica", cell: (c) => <Name name={c.name} /> },
            {
                header: "Nos filtros",
                cell: (c) =>
                    c.isSearch ? (
                        <span className="rounded-full border border-emerald-100 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            Sim
                        </span>
                    ) : (
                        muted("Não")
                    ),
            },
            { header: "Produtos", cell: (c) => <Count value={c.products} /> },
        ],
    },
};
