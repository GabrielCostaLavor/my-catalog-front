import { useEffect } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Pagination from "../shared/Pagination";
import type { ProductListProps } from "../types";
import TripCard from "./components/TripCard";
import Layout from "./Layout";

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
  const category = filterOptions.categories.find(({ id }) => id === filters.categoryId);
  const active = Boolean(filters.search || filters.categoryId || filters.brandId);

  useEffect(() => window.scrollTo(0, 0), []);

  return (
    <Layout>
      <main className="container mx-auto flex-1 px-4 py-12">
        <div className="mb-12 animate-store-fade-in text-center">
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">Descubra Sua Próxima Aventura</h1>
          <p className="text-xl text-muted-foreground">Conheça todos os nossos roteiros e experiências</p>
        </div>

        {filterOptions.categories.length > 0 && (
          <div className="mb-8">
            <h2 className="mb-6 text-2xl font-semibold">Filtrar por Categoria</h2>
            <div className="flex flex-wrap gap-3">
              {[{ id: "", name: "Todos" }, ...filterOptions.categories].map(({ id, name }) => {
                const selected = filters.categoryId === id;
                return (
                  <Button
                    key={id}
                    variant={selected ? "default" : "outline"}
                    className="h-auto rounded-full px-4 py-2"
                    aria-pressed={selected}
                    onClick={() => onFilterChange({ categoryId: id })}
                  >
                    {name}
                  </Button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mb-6 flex flex-wrap items-center gap-4">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              placeholder="Buscar roteiro..."
              aria-label="Buscar roteiro"
              value={filters.search}
              onChange={(event) => onFilterChange({ search: event.target.value })}
              className="bg-card pl-10"
            />
          </div>
          <p className="text-muted-foreground" aria-live="polite">
            {loading ? "Carregando..." : `${total} ${total === 1 ? "roteiro" : "roteiros"}`}
            {category && <> em <span className="font-semibold text-primary">{category.name}</span></>}
          </p>
          <Select value={sort} onValueChange={onSortChange}>
            <SelectTrigger className="w-[180px] bg-card sm:ml-auto" aria-label="Ordenar por">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map(({ value, label }) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {products.length > 0 ? (
          <div className={`grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${fetching ? "opacity-60" : ""}`}>
            {products.map((product) => <TripCard key={product.id} product={product} />)}
          </div>
        ) : (
          !loading && !fetching && (
            <div className="py-20 text-center">
              <p className="text-xl text-muted-foreground">Nenhum roteiro encontrado.</p>
              {active && <Button onClick={onClearFilters} className="mt-6">Ver Todos os Roteiros</Button>}
            </div>
          )
        )}
        <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
      </main>
    </Layout>
  );
};

export default ProductList;
