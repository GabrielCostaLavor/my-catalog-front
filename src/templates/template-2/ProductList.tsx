import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import Pagination from "../shared/Pagination";
import PriceFilter from "../shared/PriceFilter";
import type { ProductListProps } from "../types";
import ProductCard from "./components/ProductCard";
import Layout from "./Layout";

interface OptionListProps {
  title: string;
  options: { id: string; name: string }[];
  selected: string;
  /** "" quando o cliente desmarca. */
  onSelect: (id: string) => void;
}

/** Um filtro por vez em cada lista: é o que a busca aceita. */
const OptionList = ({ title, options, selected, onSelect }: OptionListProps) =>
  options.length > 0 && (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold">{title}</legend>
      <div className="space-y-2">
        {options.map(({ id, name }) => (
          <label key={id} className="flex cursor-pointer items-center gap-2 text-sm">
            <Checkbox checked={selected === id} onCheckedChange={(checked) => onSelect(checked ? id : "")} />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  );

type FiltersProps = Pick<ProductListProps, "filters" | "filterOptions" | "onFilterChange" | "onClearFilters"> & {
  active: boolean;
};

const Filters = ({ filters, filterOptions, onFilterChange, onClearFilters, active }: FiltersProps) => (
  <div className="space-y-6">
    <div>
      <Label className="mb-3 block text-sm font-semibold">Buscar</Label>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          placeholder="Buscar produtos..."
          aria-label="Buscar produtos"
          value={filters.search}
          onChange={(event) => onFilterChange({ search: event.target.value })}
          className="rounded-2xl pl-10"
        />
      </div>
    </div>

    <OptionList
      title="Categorias"
      options={filterOptions.categories}
      selected={filters.categoryId}
      onSelect={(categoryId) => onFilterChange({ categoryId })}
    />
    <OptionList
      title="Marcas"
      options={filterOptions.brands}
      selected={filters.brandId}
      onSelect={(brandId) => onFilterChange({ brandId })}
    />

    <div>
      <p className="mb-4 text-sm font-semibold">Preço</p>
      <PriceFilter range={filters.priceRange} max={filterOptions.maxPrice} onChange={onFilterChange} />
    </div>

    {active && (
      <Button variant="outline" className="w-full rounded-2xl" onClick={onClearFilters}>
        <X className="mr-2 h-4 w-4" aria-hidden />
        Limpar Filtros
      </Button>
    )}
  </div>
);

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
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [min, max] = filters.priceRange;
  const active =
    Boolean(filters.search || filters.categoryId || filters.brandId) || min > 0 || max < filterOptions.maxPrice;
  const filterProps = { filters, filterOptions, onFilterChange, onClearFilters, active };

  useEffect(() => window.scrollTo(0, 0), []);

  return (
    <Layout>
      <main className="flex-1 py-12">
        <div className="container">
          <div className="mb-12 text-center">
            <p className="mb-3 text-sm font-medium uppercase tracking-[0.3em] text-muted-foreground">Coleção Completa</p>
            <h1 className="text-4xl font-bold md:text-5xl">Nossos Produtos</h1>
          </div>

          <div className="flex gap-8">
            <aside className="hidden w-72 shrink-0 lg:block">
              <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-3xl bg-card p-6 shadow-soft">
                <h2 className="mb-6 text-lg font-bold">Filtros</h2>
                <Filters {...filterProps} />
              </div>
            </aside>

            <div className="min-w-0 flex-1">
              <div className="mb-8 flex flex-wrap items-center gap-3">
                <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="rounded-full lg:hidden">
                      <SlidersHorizontal className="mr-2 h-4 w-4" aria-hidden />
                      Filtros
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80 overflow-y-auto" aria-describedby={undefined}>
                    <SheetHeader>
                      <SheetTitle>Filtros</SheetTitle>
                    </SheetHeader>
                    <div className="mt-6">
                      <Filters {...filterProps} />
                    </div>
                  </SheetContent>
                </Sheet>

                <p className="text-sm text-muted-foreground" aria-live="polite">
                  {loading ? "Carregando..." : `${total} produto${total === 1 ? "" : "s"}`}
                </p>
                <Select value={sort} onValueChange={onSortChange}>
                  <SelectTrigger className="ml-auto w-[180px] rounded-full" aria-label="Ordenar por">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {sortOptions.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {products.length > 0 ? (
                <div className={`grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3 ${fetching ? "opacity-60" : ""}`}>
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                !loading &&
                !fetching && (
                  <div className="rounded-3xl bg-muted/30 py-16 text-center">
                    <p className="mb-4 text-lg text-muted-foreground">Nenhum produto encontrado.</p>
                    {active && (
                      <Button variant="outline" className="rounded-full" onClick={onClearFilters}>
                        Limpar Filtros
                      </Button>
                    )}
                  </div>
                )
              )}

              <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} buttonClassName="rounded-full" />
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
};

export default ProductList;
