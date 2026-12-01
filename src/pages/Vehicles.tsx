import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { SlidersHorizontal } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VehicleCard from "@/components/VehicleCard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import gsap from "gsap";
import { dashboardApi } from "@/lib/api";
import { resolveMediaUrl } from "@/lib/utils";
import type { Characteristic, IProduct } from "@/lib/types/api";
import { useSearchParams } from "react-router-dom";

type VehicleCardData = {
  id: string;
  slug: string;
  name: string;
  price: string;
  priceValue: number;
  year: string;
  yearValue: number;
  km: string;
  kmValue: number;
  transmission: string;
  fuel: string;
  location: string;
  images: string;
};

const ALL_BRANDS_VALUE = "__all_brands__";
const ALL_CHARACTERISTICS_VALUE = "__all_characteristics__";
const ALL_CATEGORIES_VALUE = "__all_categories__";

const Vehicles = () => {
  const [rawProducts, setRawProducts] = useState<IProduct[]>([]);
  const [filteredVehicles, setFilteredVehicles] = useState<VehicleCardData[]>([]);
  const [displayVehicles, setDisplayVehicles] = useState<VehicleCardData[]>([]);
  const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [characteristics, setCharacteristics] = useState<Characteristic[]>([]);
  const [tags, setTags] = useState<{ id: string; name: string }[]>([]);
  const [searchableCharacteristics, setSearchableCharacteristics] = useState<Characteristic[]>([]);
  const [selectedBrand, setSelectedBrand] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedCharacteristics, setSelectedCharacteristics] = useState<Record<string, string>>({});
  const [selectedTag, setSelectedTag] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500000]);
  const [priceMaxLimit, setPriceMaxLimit] = useState(500000);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(9);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFiltering, setIsFiltering] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const pageRef = useRef<HTMLDivElement>(null);

  const characteristicFilters = useMemo(
    () =>
      Object.entries(selectedCharacteristics)
        .filter(([, value]) => Boolean(value))
        .map(([name, value]) => ({ name, value })),
    [selectedCharacteristics],
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedBrand, selectedCategory, searchTerm, characteristicFilters, selectedTag, priceRange[1]]);

  useEffect(() => {
    const urlSearchTerm = searchParams.get('search');
    setSearchTerm(urlSearchTerm || "");

  }, [searchParams]);

  const mapProductsToVehicles = useCallback((products: IProduct[]): VehicleCardData[] => {
    const getCharValue = (product: any, target: string) =>
      product.characteristics?.find(
        (c: any) => c.characteristic?.name?.toLowerCase() === target.toLowerCase(),
      )?.value || "";

    return (products || []).map((product: any) => {
      const priceBase = product.special_price ?? product.price;
      const priceValue =
        typeof priceBase === "number"
          ? priceBase
          : Number(priceBase) || 0;
      const year = getCharValue(product, "Ano");
      const yearValue = parseInt(year, 10) || 0;
      const km = getCharValue(product, "Quilometragem");
      const kmValue = parseInt((km || "").toString().replace(/\D/g, ""), 10) || 0;
      const transmission = getCharValue(product, "Câmbio");
      const fuel = getCharValue(product, "Combustível");
      const attachment =
        product.product_attachements?.find((att: any) => att.is_default)?.attachement
          ?.media_url ??
        product.product_attachements?.[0]?.attachement?.media_url ??
        "";
      
      return {
        id: product.slug || product.id,
        slug: product.slug || product.id,
        name: product.name,
        price: priceValue ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(priceValue) : "Sob consulta",
        priceValue,
        year: year || "—",
        yearValue,
        km: km || "—",
        kmValue,
        transmission: transmission || "—",
        fuel: fuel || "—",
        location: product.brand?.name || "Disponível",
        images: resolveMediaUrl(attachment),
      };
    });
  }, []);

const characteristicOptions = useMemo(() => {
  const optionsMap: Record<string, string[]> = {};
  (searchableCharacteristics || [])
    .filter(char => ['Cor', 'Ano', 'Quilometragem', 'Combustível', 'Câmbio'].includes(char.name))
    .forEach((char) => {
      optionsMap[char.name] = [];
    });

    rawProducts.forEach((product) => {
      product.characteristics?.forEach((char: any) => {
        const charName = char.characteristic?.name;
      if (!charName || !(charName in optionsMap) || !['Cor', 'Ano', 'Quilometragem', 'Combustível', 'Câmbio'].includes(charName)) return;
      if (char.value && !optionsMap[charName].includes(char.value)) {
        optionsMap[charName].push(char.value);
      }
      });
    });

    Object.keys(optionsMap).forEach((key) => optionsMap[key].sort());
    return optionsMap;
  }, [rawProducts, searchableCharacteristics]);

  const sortVehicles = useCallback(
    (vehiclesList: VehicleCardData[]) => {
      const sorted = [...vehiclesList];
      switch (sortBy) {
        case "price-asc":
          sorted.sort((a, b) => (a.priceValue || 0) - (b.priceValue || 0));
          break;
        case "price-desc":
          sorted.sort((a, b) => (b.priceValue || 0) - (a.priceValue || 0));
          break;
        case "year-desc":
          sorted.sort((a, b) => (b.yearValue || 0) - (a.yearValue || 0));
          break;
        case "km-asc":
          sorted.sort((a, b) => (a.kmValue || 0) - (b.kmValue || 0));
          break;
        default:
          break;
      }
      return sorted;
    },
    [sortBy],
  );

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

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [brandsRes, categoriesRes, characteristicsRes, tagsRes] = await Promise.all([
          dashboardApi.getPublicBrands(),
          dashboardApi.getPublicCategories(),
          dashboardApi.getSearchableCharacteristics(),
          dashboardApi.getTags(),
        ]);

        const brandData = (brandsRes.data?.data ?? []).map((brand: any) => ({
          id: brand.id,
          name: brand.name,
        }));
        setBrands(brandData);

        const categoryData = (categoriesRes.data?.data ?? []).map((cat: any) => ({
          id: cat.id,
          name: cat.name,
        }));
        setCategories(categoryData);

        const tagData = (tagsRes.data?.data ?? []).map((tag: any) => ({
          id: tag.id,
          name: tag.name,
        }));
        setTags(tagData);

      const characteristicData = (characteristicsRes.data?.data ?? [])
        .filter((char: any) => ['Cor', 'Ano', 'Quilometragem', 'Combustível', 'Câmbio'].includes(char.      name)) as Characteristic[];
      setSearchableCharacteristics(characteristicData);

      } catch (error) {
        console.error("Erro ao carregar veículos", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const currentMaxPrice = priceRange[1];
    const hasServerFilters =
      Boolean(selectedBrand) ||
      Boolean(selectedCategory) ||
      Boolean(searchTerm) ||
      Boolean(selectedTag) ||
      characteristicFilters.length > 0 ||
      currentMaxPrice !== priceMaxLimit;

    const runFilter = async () => {
      setIsFiltering(true);
      try {
        if (!hasServerFilters) {
          const response = await dashboardApi.getProducts({ page: currentPage, limit: pageSize });
          const data = response.data?.data ?? {};
          const items = (data as any).items ?? (data as any) ?? [];
          setRawProducts(items as IProduct[]);
          const mappedVehicles = mapProductsToVehicles(items);
          setFilteredVehicles(mappedVehicles);
          setTotalItems((data as any).total ?? mappedVehicles.length);
          const maxPriceFromApi = (data as any).maxPrice ?? 0;
          const maxPriceFromData = mappedVehicles.reduce(
            (max, item) => Math.max(max, item.priceValue || 0),
            0,
          );
          const limitValue = Math.max(maxPriceFromApi, maxPriceFromData, 500000);
          if (limitValue > 0) {
            setPriceMaxLimit(limitValue);
            setPriceRange([0, limitValue]);
          }
          return;
        }

        const params: any = { page: currentPage, limit: pageSize };
        if (selectedBrand) params.brand_id = selectedBrand;
        if (selectedCategory) params.category_id = selectedCategory;
        if (searchTerm) params.name = searchTerm;
        if (currentMaxPrice !== priceMaxLimit) params.max_price = currentMaxPrice;
        if (characteristicFilters.length) params.characteristics = characteristicFilters;
        if (selectedTag) params.tag_id = selectedTag;
        
        const response = await dashboardApi.filterProducts(params);
        const data = response.data?.data ?? {};
        const items = (data as any).items ?? (data as any) ?? [];
        const mapped = mapProductsToVehicles(items);
        setFilteredVehicles(mapped);
        setTotalItems((data as any).total ?? mapped.length);
        const maxPriceFromApi = (data as any).maxPrice ?? 0;
        const maxPriceFromData = mapped.reduce(
          (max, item) => Math.max(max, item.priceValue || 0),
          0,
        );
        const limitValue = Math.max(maxPriceFromApi, maxPriceFromData, 500000);
        if (limitValue > 0) {
          setPriceMaxLimit(limitValue);
          setPriceRange([0, limitValue]);
        }
      } catch (error) {
        console.error("Erro ao filtrar veículos", error);
      } finally {
        setIsFiltering(false);
      }
    };

    runFilter();
  }, [
    selectedBrand,
    selectedCategory,
    searchTerm,
    characteristicFilters,
    selectedTag,
    priceRange[1],
    priceMaxLimit,
    mapProductsToVehicles,
    currentPage,
    pageSize,
  ]);

  useEffect(() => {
    const withinPrice = filteredVehicles.filter(
      (v) => v.priceValue >= priceRange[0] && v.priceValue <= priceRange[1],
    );
    setDisplayVehicles(sortVehicles(withinPrice));
  }, [filteredVehicles, priceRange, sortVehicles]);

  const handleCharacteristicChange = (name: string, value: string) => {
    setSelectedCharacteristics((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const clearFilters = () => {
    setSelectedBrand("");
    setSelectedCategory("");
    setSearchTerm("");
    setSelectedTag("");
    setSelectedCharacteristics({});
    setPriceRange([0, priceMaxLimit]);
    setCurrentPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  return (
    <div ref={pageRef} className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 pt-32 pb-16">
        <div className="page-header mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Nossos <span className="text-primary">Veículos</span>
          </h1>
          <p className="text-muted-foreground">
            {loading ? "Carregando veículos..." : `${totalItems} veículo(s) disponível(is)`}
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
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Limpar
                </Button>
              </div>

              <div className="mb-6 space-y-2">
                <Label htmlFor="search">Buscar por nome</Label>
                <Input
                  id="search"
                  placeholder="Digite o nome do veículo"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="mb-6">
                <Label className="mb-3 block">Faixa de Preço</Label>
                <div className="px-2">
                  <Slider
                    min={0}
                    max={priceMaxLimit}
                    step={1000}
                    value={priceRange}
                    onValueChange={(value) => setPriceRange([value[0], value[1]] as [number, number])}
                    className="mb-4"
                  />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>R$ {priceRange[0].toLocaleString("pt-BR")}</span>
                    <span>R$ {priceRange[1].toLocaleString("pt-BR")}</span>
                  </div>
                </div>
              </div>
              {categories.length > 0 && (
                <div className="mb-6">
                  <Label className="mb-3 block">Categoria</Label>
                  <RadioGroup
                    value={selectedCategory || ALL_CATEGORIES_VALUE}
                    onValueChange={(value) =>
                      setSelectedCategory(value === ALL_CATEGORIES_VALUE ? "" : value)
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
                  brands && brands.length > 0 && (
                    <div className="mb-6">
                      <Label className="mb-3 block">Marca</Label>
                      <Select
                        value={selectedBrand || ALL_BRANDS_VALUE}
                        onValueChange={(value) =>
                          setSelectedBrand(value === ALL_BRANDS_VALUE ? "" : value)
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
                  value={selectedTag || "all"}
                  onValueChange={(value) => 
                    setSelectedTag(value === 'all' ? "" : value)
                  }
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

              {searchableCharacteristics.length > 0 && (
                <div className="space-y-4">
                  {searchableCharacteristics.map((char) => {
                    const options = characteristicOptions[char.name] || [];
                    const selectedValue = selectedCharacteristics[char.name] ?? "";
                    return (
                      <div key={char.id}>
                        <Label className="mb-2 block">{char.name}</Label>
                        {options.length > 0 ? (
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
                              {options.map((opt) => (
                                <SelectItem key={opt} value={opt}>
                                  {opt}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Input
                            value={selectedCharacteristics[char.name] ?? ""}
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

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48 ml-auto">
                  <SelectValue placeholder="Ordenar por" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Mais Recentes</SelectItem>
                  <SelectItem value="price-asc">Menor Preço</SelectItem>
                  <SelectItem value="price-desc">Maior Preço</SelectItem>
                  <SelectItem value="year-desc">Ano (Mais Novo)</SelectItem>
                  <SelectItem value="km-asc">Menor KM</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isFiltering && (
              <p className="text-sm text-muted-foreground mb-4">
                Aplicando filtros, aguarde...
              </p>
            )}

            {loading ? (
              <div className="text-center py-20">
                <p className="text-xl text-muted-foreground">Carregando veículos...</p>
              </div>
            ) : displayVehicles.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {displayVehicles.map((vehicle, index) => (
                    <VehicleCard
                      key={vehicle.id}
                      {...vehicle}
                      id={vehicle.id}
                      slug={vehicle.slug}
                      index={index}
                    />
                  ))}
                </div>
                <div className="flex justify-between items-center mt-6">
                  <p className="text-sm text-muted-foreground">
                    Página {currentPage} de {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      Anterior
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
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
                <Button onClick={clearFilters} className="mt-4">
                  Limpar Filtros
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Vehicles;
