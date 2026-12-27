import { useState, useEffect, useRef } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import gsap from "gsap";
import type { ProductListProps } from "../types";
import Layout from "./Layout";
import VehicleCard from "./components/VehicleCard";
import { toVehicleCard } from "./to-vehicle-card";

const ALL_BRANDS_VALUE = "__all_brands__";
const ALL_CHARACTERISTICS_VALUE = "__all_characteristics__";
const ALL_CATEGORIES_VALUE = "__all_categories__";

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
  const { categories, brands, tags, characteristics, maxPrice } = filterOptions;
  const [showFilters, setShowFilters] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pageRef.current) {
      gsap.from(pageRef.current.querySelector(".page-header"), {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
      });
    }
  }, []);

  const handleCharacteristicChange = (name: string, value: string) =>
    onFilterChange({ characteristics: { ...filters.characteristics, [name]: value } });

  return (
    <Layout>
      <div ref={pageRef} className="container mx-auto px-4 pt-32 pb-16">
        <div className="page-header mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Nossos <span className="text-primary">Veículos</span>
          </h1>
          <p className="text-muted-foreground">
            {loading ? "Carregando veículos..." : `${total} veículo(s) disponível(is)`}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <aside className={`lg:w-80 ${showFilters ? "block" : "hidden lg:block"}`}>
            <div className="bg-card rounded-xl p-6 shadow-card border border-border sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5" />
                  Filtros
                </h2>
                <Button variant="ghost" size="sm" onClick={onClearFilters}>
                  Limpar
                </Button>
              </div>

              <div className="mb-6 space-y-2">
                <Label htmlFor="search">Buscar por nome</Label>
                <Input
                  id="search"
                  placeholder="Digite o nome do veículo"
                  value={filters.search}
                  onChange={(e) => onFilterChange({ search: e.target.value })}
                />
              </div>

              <div className="mb-6">
                <Label className="mb-3 block">Faixa de Preço</Label>
                <div className="px-2">
                  <Slider
                    min={0}
                    max={maxPrice}
                    step={1000}
                    value={filters.priceRange}
                    onValueChange={([min, max]) => onFilterChange({ priceRange: [min, max] })}
                    className="mb-4"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>R$ {filters.priceRange[0].toLocaleString("pt-BR")}</span>
                    <span>R$ {filters.priceRange[1].toLocaleString("pt-BR")}</span>
                  </div>
                </div>
              </div>
              {categories.length > 0 && (
                <div className="mb-6">
                  <Label className="mb-3 block">Categoria</Label>
                  <RadioGroup
                    value={filters.categoryId || ALL_CATEGORIES_VALUE}
                    onValueChange={(value) =>
                      onFilterChange({ categoryId: value === ALL_CATEGORIES_VALUE ? "" : value })
                    }
                    className="space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <RadioGroupItem id="category-all" value={ALL_CATEGORIES_VALUE} />
                      <Label htmlFor="category-all" className="cursor-pointer">
                        Todas
                      </Label>
                    </div>
                    {categories.map((cat) => (
                      <div key={cat.id} className="flex items-center gap-2">
                        <RadioGroupItem id={`category-${cat.id}`} value={cat.id} />
                        <Label htmlFor={`category-${cat.id}`} className="cursor-pointer">
                          {cat.name}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              )}
              <>
                {
                  brands.length > 0 && (
                    <div className="mb-6">
                      <Label className="mb-3 block">Marca</Label>
                      <Select
                        value={filters.brandId || ALL_BRANDS_VALUE}
                        onValueChange={(value) =>
                          onFilterChange({ brandId: value === ALL_BRANDS_VALUE ? "" : value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a marca" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={ALL_BRANDS_VALUE}>Todas</SelectItem>
                          {brands.map((brand) => (
                            <SelectItem key={brand.id} value={brand.id} className="">
                              {brand.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )
                }
              </>
            
              <div className="mb-6">
                <Label className="mb-3 block">Tags</Label>
                <Select
                  value={filters.tagId || "all"}
                  onValueChange={(value) => onFilterChange({ tagId: value === "all" ? "" : value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione as tags" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {tags.map((tag) => (
                      <SelectItem key={tag.id} value={tag.id}>
                        {tag.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {characteristics.length > 0 && (
                <div className="space-y-4">
                  {characteristics.map((char) => {
                    const selectedValue = filters.characteristics[char.name] ?? "";
                    return (
                      <div key={char.id}>
                        <Label className="mb-2 block">{char.name}</Label>
                        {char.values.length > 0 ? (
                          <Select
                            value={selectedValue || ALL_CHARACTERISTICS_VALUE}
                            onValueChange={(value) =>
                              handleCharacteristicChange(
                                char.name,
                                value === ALL_CHARACTERISTICS_VALUE ? "" : value,
                              )
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder={`Selecione ${char.name}`} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={ALL_CHARACTERISTICS_VALUE}>Todos</SelectItem>
                              {char.values.map((opt) => (
                                <SelectItem key={opt} value={opt}>
                                  {opt}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Input
                            value={selectedValue}
                            onChange={(e) => handleCharacteristicChange(char.name, e.target.value)}
                            placeholder={`Valor para ${char.name}`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>

          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <Button
                variant="outline"
                className="lg:hidden"
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                Filtros
              </Button>

              <Select value={sort} onValueChange={onSortChange}>
                <SelectTrigger className="w-48 ml-auto">
                  <SelectValue placeholder="Ordenar por" />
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

            {fetching && (
              <p className="text-sm text-muted-foreground mb-4">
                Aplicando filtros, aguarde...
              </p>
            )}

            {loading ? (
              <div className="text-center py-20">
                <p className="text-xl text-muted-foreground">Carregando veículos...</p>
              </div>
            ) : products.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {products.map((product, index) => (
                    <VehicleCard key={product.id} {...toVehicleCard(product)} index={index} />
                  ))}
                </div>
                <div className="flex justify-between items-center mt-6">
                  <p className="text-sm text-muted-foreground">
                    Página {page} de {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page === 1}
                      onClick={() => onPageChange(Math.max(1, page - 1))}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                    >
                      Próxima
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-20">
                <p className="text-xl text-muted-foreground">
                  Nenhum veículo encontrado com os filtros selecionados.
                </p>
                <Button onClick={onClearFilters} className="mt-4">
                  Limpar Filtros
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProductList;
