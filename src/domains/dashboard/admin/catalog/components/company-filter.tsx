import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Building2, Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { adminCatalogService } from "../services/catalog";
import type { CatalogCompany } from "../types";

export const ALL_COMPANIES_LABEL = "Todas as empresas";

const itemClass = "data-[selected='true']:bg-blue-50 data-[selected=true]:text-blue-700";

/** Empresa escolhida no filtro, guardada na URL (`?companyId=`). */
export function useCompanyFilter() {
    const [params, setParams] = useSearchParams();
    const raw = Number(params.get("companyId"));
    const companyId = Number.isInteger(raw) && raw > 0 ? raw : null;

    const setCompanyId = (id: number | null) => {
        const next = new URLSearchParams(params);
        if (id) next.set("companyId", String(id));
        else next.delete("companyId");
        next.delete("page");
        setParams(next);
    };

    return { companyId, setCompanyId };
}

/** Lista de empresas do filtro, carregada uma vez por página. */
export function useCatalogCompanies() {
    const [companies, setCompanies] = useState<CatalogCompany[]>([]);
    useEffect(() => {
        let ativo = true;
        adminCatalogService
            .companies()
            .then((data) => ativo && setCompanies(data))
            .catch(() => ativo && setCompanies([]));
        return () => {
            ativo = false;
        };
    }, []);
    return companies;
}

interface CompanyFilterProps {
    companies: CatalogCompany[];
    companyId: number | null;
    onChange: (id: number | null) => void;
}

/** Seletor com busca: as empresas de teste se acumulam, então uma lista simples não serve. */
export function CompanyFilter({ companies, companyId, onChange }: CompanyFilterProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const selected = companies.find((c) => c.id === companyId);
    const label = companyId ? selected?.name ?? `Empresa #${companyId}` : ALL_COMPANIES_LABEL;

    // A busca começa vazia a cada abertura, senão esconde as outras empresas.
    const toggle = (next: boolean) => {
        setOpen(next);
        setQuery("");
    };

    const pick = (id: number | null) => {
        onChange(id);
        toggle(false);
    };

    return (
        <Popover open={open} onOpenChange={toggle}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    aria-label={`Filtrar por empresa: ${label}`}
                    data-testid="company-filter"
                    className="h-10 w-full justify-between gap-2 rounded-xl border-gray-200 bg-white px-3 font-medium text-gray-800 shadow-sm hover:bg-gray-50 hover:text-gray-900 data-[state=open]:border-blue-300 data-[state=open]:ring-2 data-[state=open]:ring-blue-100 sm:w-72"
                >
                    <span className="flex min-w-0 items-center gap-2">
                        <Building2 className="size-4 shrink-0 text-blue-500" aria-hidden />
                        <span className="truncate">{label}</span>
                    </span>
                    <ChevronsUpDown className="size-4 shrink-0 text-gray-400" aria-hidden />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[--radix-popover-trigger-width] min-w-72 p-0" align="end">
                <Command>
                    <CommandInput placeholder="Buscar empresa..." value={query} onValueChange={setQuery} />
                    <CommandList>
                        <CommandEmpty>Nenhuma empresa encontrada.</CommandEmpty>
                        <CommandGroup>
                            <CommandItem
                                value={ALL_COMPANIES_LABEL}
                                onSelect={() => pick(null)}
                                className={itemClass}
                                forceMount
                            >
                                <Check className={cn("mr-2 size-4", companyId ? "opacity-0" : "opacity-100")} />
                                {ALL_COMPANIES_LABEL}
                            </CommandItem>
                            {companies.map((company) => (
                                <CommandItem
                                    key={company.id}
                                    value={`${company.name ?? "Sem nome"} #${company.id}`}
                                    onSelect={() => pick(company.id)}
                                    className={itemClass}
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 size-4",
                                            company.id === companyId ? "opacity-100" : "opacity-0",
                                        )}
                                    />
                                    <span className="truncate">{company.name ?? "Sem nome"}</span>
                                    <span className="ml-auto pl-2 text-xs text-muted-foreground">#{company.id}</span>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
