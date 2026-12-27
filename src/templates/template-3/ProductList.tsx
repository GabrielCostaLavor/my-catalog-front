import { useEffect, useState } from "react";
import { ChevronRight, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { storeRoutes } from "@/shared/lib/store-routes";
import Pagination from "../shared/Pagination";
import PriceFilter from "../shared/PriceFilter";
import type { ProductListProps } from "../types";
import ProductCard from "./components/ProductCard";
import Layout from "./Layout";
import { CONTAINER } from "./styles";

interface FilterGroupProps {
  title: string;
  options: { key: string; label: string }[];
  selected: string;
  /** "" quando o cliente desmarca. */
  onSelect: (key: string) => void;
}

const FilterGroup = ({ title, options, selected, onSelect }: FilterGroupProps) =>
  options.length > 0 && (
    <fieldset className="mb-4 border-b border-border pb-4">
      <legend className="mb-3 font-semibold">{title}</legend>
      {options.map(({ key, label }) => (
        <label key={key} className="flex cursor-pointer items-center gap-2 py-1.5 text-sm transition-colors hover:text-primary">
          <Checkbox checked={selected === key} onCheckedChange={(checked) => onSelect(checked ? key : "")} />
          {label}
        </label>
      ))}
    </fieldset>
  );

const Filters = ({
  filters,
  filterOptions,
  onFilterChange,
  onClearFilters,
}: Pick<ProductListProps, "filters" | "filterOptions" | "onFilterChange" | "onClearFilters">) => (
  <>
    <FilterGroup
      title="Categoria"
      options={filterOptions.categories.map(({ id, name }) => ({ key: id, label: name }))}
      selected={filters.categoryId}
      onSelect={(categoryId) => onFilterChange({ categoryId })}
    />
    <FilterGroup
      title="Marca"
      options={filterOptions.brands.map(({ id, name }) => ({ key: id, label: name }))}
      selected={filters.brandId}
      onSelect={(brandId) => onFilterChange({ brandId })}
    />
    {filterOptions.characteristics
      .filter(({ values }) => values.length > 0)
      .map(({ id, name, values }) => (
        <FilterGroup
          key={id}
          title={name}
          options={values.slice(0, 8).map((value) => ({ key: value, label: value }))}
          selected={filters.characteristics[name] ?? ""}
          onSelect={(value) => onFilterChange({ characteristics: { ...filters.characteristics, [name]: value } })}
        />
      ))}
    <p className="mb-4 font-semibold">Preço</p>
    <PriceFilter range={filters.priceRange} max={filterOptions.maxPrice} onChange={onFilterChange} />
    <Button variant="outline" className="mt-6 w-full" onClick={onClearFilters}>
      Limpar Filtros
    </Button>
  </>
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
  const category = filterOptions.categories.find(({ id }) => id === filters.categoryId);
  const title = category?.name ?? (filters.search ? `Busca por "${filters.search}"` : "Todos os Produtos");
  const filterProps = { filters, filterOptions, onFilterChange, onClearFilters };

  useEffect(() => window.scrollTo(0, 0), [filters.categoryId]);

  return (
    <Layout>
      <main className="flex-1 bg-secondary/30 pb-12">
        <div className={CONTAINER}>
          <nav className="flex items-center gap-2 py-4 text-sm text-muted-foreground" aria-label="Você está em">
            <Link to={storeRoutes.home} className="hover:text-primary">Home</Link>
            <ChevronRight className="h-4 w-4" aria-hidden />
            <span className="text-foreground">{title}</span>
          </nav>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">{title}</h1>
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {loading ? "Carregando..." : `${total} produto${total === 1 ? "" : "s"}`}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <SlidersHorizontal className="mr-2 h-4 w-4" aria-hidden />
                    Filtros
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto" aria-describedby={undefined}>
                  <SheetTitle className="mb-6">Filtros</SheetTitle>
                  <Filters {...filterProps} />
                </SheetContent>
              </Sheet>
              <Select value={sort} onValueChange={onSortChange}>
                <SelectTrigger className="w-[180px] bg-background" aria-label="Ordenar por">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-8">
            <aside className="hidden w-64 shrink-0 lg:block">
              <div className="rounded-xl bg-background p-6">
                <Filters {...filterProps} />
              </div>
            </aside>

            <div className="min-w-0 flex-1">
              {products.length > 0 ? (
                <div className={`grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4 ${fetching ? "opacity-60" : ""}`}>
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                !loading && !fetching && (
                  <p className="py-12 text-center text-muted-foreground">Nenhum produto encontrado</p>
                )
              )}
              <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
            </div>
          </div>
        </div>
      </main>
    </Layout>
  );
};

export default ProductList;
