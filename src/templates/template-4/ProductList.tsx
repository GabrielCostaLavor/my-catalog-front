import { useEffect, useId } from "react";
import { Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Pagination from "../shared/Pagination";
import PriceFilter from "../shared/PriceFilter";
import type { ProductListProps } from "../types";
import TripCard from "./components/TripCard";
import Layout from "./Layout";

/** O Select não aceita valor vazio. */
const ALL = "__all__";

interface FilterSelectProps {
  label: string;
  allLabel: string;
  options: { id: string; name: string }[];
  value: string;
  onChange: (id: string) => void;
}

const FilterSelect = ({ label, allLabel, options, value, onChange }: FilterSelectProps) => {
  const id = useId();
  if (options.length === 0) return null;
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value || ALL} onValueChange={(next) => onChange(next === ALL ? "" : next)}>
        <SelectTrigger id={id}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>{allLabel}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.id} value={option.id}>{option.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

const ProductList = ({
  products,
  total,
  loading,
  fetching,
  filters,
  filterOptions,
  onFilterChange,
  onClearFilters,
  sort,
  sortOptions,
  onSortChange,
  page,
  totalPages,
  onPageChange,
}: ProductListProps) => {
  const [min, max] = filters.priceRange;
  const active =
    Boolean(filters.search || filters.categoryId || filters.brandId || filters.tagId) ||
    min > 0 ||
    max < filterOptions.maxPrice;

  useEffect(() => window.scrollTo(0, 0), []);

  return (
    <Layout>
      <main className="container mx-auto flex-1 px-4 py-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="mb-2 text-3xl font-bold md:text-4xl">Todas as Viagens</h1>
            <p className="text-muted-foreground" aria-live="polite">
              {loading ? "Carregando..." : `Encontramos ${total} ${total === 1 ? "viagem" : "viagens"} para você`}
            </p>
          </div>
          <Select value={sort} onValueChange={onSortChange}>
            <SelectTrigger className="w-[180px]" aria-label="Ordenar por">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map(({ value, label }) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-8 lg:grid-cols-4">
          <aside className="lg:col-span-1">
            <div className="rounded-lg border bg-card p-6 shadow-soft lg:sticky lg:top-20">
              <div className="mb-6 flex h-8 items-center justify-between">
                <div className="flex items-center gap-2">
                  <Filter className="h-5 w-5" aria-hidden />
                  <h2 className="text-lg font-semibold">Filtros</h2>
                </div>
                {active && (
                  <Button variant="ghost" size="sm" onClick={onClearFilters}>
                    <X className="mr-1 h-4 w-4" aria-hidden />
                    Limpar
                  </Button>
                )}
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="trip-search">Buscar</Label>
                  <Input
                    id="trip-search"
                    placeholder="Para onde você quer ir?"
                    value={filters.search}
                    onChange={(event) => onFilterChange({ search: event.target.value })}
                  />
                </div>
                <FilterSelect
                  label="Categoria"
                  allLabel="Todas"
                  options={filterOptions.categories}
                  value={filters.categoryId}
                  onChange={(categoryId) => onFilterChange({ categoryId })}
                />
                <FilterSelect
                  label="Parceiro"
                  allLabel="Todos"
                  options={filterOptions.brands}
                  value={filters.brandId}
                  onChange={(brandId) => onFilterChange({ brandId })}
                />
                <FilterSelect
                  label="Tipo de Viagem"
                  allLabel="Todos"
                  options={filterOptions.tags}
                  value={filters.tagId}
                  onChange={(tagId) => onFilterChange({ tagId })}
                />
                <div className="space-y-4">
                  <p className="text-sm font-medium">Preço</p>
                  <PriceFilter range={filters.priceRange} max={filterOptions.maxPrice} onChange={onFilterChange} />
                </div>
              </div>
            </div>
          </aside>

          <div className="lg:col-span-3">
            {products.length > 0 ? (
              <div className={`grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3 ${fetching ? "opacity-60" : ""}`}>
                {products.map((product) => (
                  <TripCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              !loading && !fetching && (
                <div className="py-12 text-center">
                  <p className="mb-4 text-xl text-muted-foreground">Nenhuma viagem encontrada</p>
                  {active && <Button onClick={onClearFilters}>Limpar Filtros</Button>}
                </div>
              )
            )}
            <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
          </div>
        </div>
      </main>
    </Layout>
  );
};

export default ProductList;
