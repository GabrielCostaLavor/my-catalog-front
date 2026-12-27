import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { dashboardApi } from "@/lib/api";
import type { Characteristic } from "@/lib/types/api";
import type { ProductFilters, StoreProduct } from "@/templates/types";
import { useStoreTemplate } from "./StoreShell";
import { readProductPage } from "./store-mappers";

const DEFAULT_PAGE_SIZE = 12;

/** Filtros que podem vir no endereço: ?category=, ?brand= e ?search=. */
type UrlFilters = Pick<ProductFilters, "search" | "categoryId" | "brandId">;
const readUrlFilters = (params: URLSearchParams): UrlFilters => ({
  search: params.get("search") ?? "",
  categoryId: params.get("category") ?? "",
  brandId: params.get("brand") ?? "",
});

type Option = { id: string; name: string };
const toOptions = (items: Option[] | undefined): Option[] =>
  (items ?? []).map(({ id, name }) => ({ id, name }));

const ProductListPage = () => {
  const {
    ProductList,
    sortOptions,
    filterCharacteristics,
    pageSize = DEFAULT_PAGE_SIZE,
    minPriceLimit = 0,
  } = useStoreTemplate();
  const [searchParams] = useSearchParams();
  const { key: navigation } = useLocation();

  const [brands, setBrands] = useState<Option[]>([]);
  const [categories, setCategories] = useState<Option[]>([]);
  const [tags, setTags] = useState<Option[]>([]);
  const [searchableCharacteristics, setSearchableCharacteristics] = useState<Option[]>([]);

  const [selected, setSelected] = useState<Omit<ProductFilters, "priceRange">>(() => ({
    ...readUrlFilters(searchParams),
    tagId: "",
    characteristics: {},
  }));
  /** null = sem filtro de preço. */
  const [price, setPrice] = useState<[number, number] | null>(null);
  const [maxPrice, setMaxPrice] = useState(minPriceLimit);
  const [sort, setSort] = useState(sortOptions[0].value);
  const [page, setPage] = useState(1);

  const [products, setProducts] = useState<StoreProduct[]>([]);
  /** Produtos sem filtros: é deles que saem as sugestões de cada característica. */
  const [unfilteredProducts, setUnfilteredProducts] = useState<StoreProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);

  const { search, categoryId, brandId, tagId, characteristics } = selected;
  const [minSelected, maxSelected] = price ?? [0, maxPrice];

  const updateFilters = useCallback(
    ({ priceRange, ...changes }: Partial<ProductFilters>) => {
      setSelected((current) => ({ ...current, ...changes }));
      if (priceRange) {
        const [min, max] = priceRange;
        setPrice(min <= 0 && max >= maxPrice ? null : priceRange);
      }
    },
    [maxPrice],
  );

  const characteristicFilters = useMemo(
    () =>
      Object.entries(characteristics)
        .filter(([, value]) => Boolean(value))
        .map(([name, value]) => ({ name, value })),
    [characteristics],
  );

  useEffect(() => {
    setPage(1);
  }, [brandId, categoryId, search, characteristicFilters, tagId, price]);

  // Cada navegação aplica os filtros do endereço. Categoria e marca escolhidas
  // na tela só mudam se o link atual ou o anterior também filtra por elas.
  const previousUrl = useRef(readUrlFilters(searchParams));
  useEffect(() => {
    const url = readUrlFilters(searchParams);
    const previous = previousUrl.current;
    previousUrl.current = url;
    setSelected((current) => ({
      ...current,
      search: url.search,
      categoryId: url.categoryId || previous.categoryId ? url.categoryId : current.categoryId,
      brandId: url.brandId || previous.brandId ? url.brandId : current.brandId,
    }));
  }, [navigation, searchParams]);

  useEffect(() => {
    const fetchFilterOptions = async () => {
      setLoading(true);
      try {
        const [brandsRes, categoriesRes, characteristicsRes, tagsRes] = await Promise.all([
          dashboardApi.getPublicBrands(),
          dashboardApi.getPublicCategories(),
          dashboardApi.getSearchableCharacteristics(),
          dashboardApi.getTags(),
        ]);

        setBrands(toOptions(brandsRes.data?.data));
        setCategories(toOptions(categoriesRes.data?.data));
        // A API devolve a lista direto, apesar do tipo paginado.
        setTags(toOptions((tagsRes.data?.data as unknown as (Option & { is_active?: boolean })[])?.filter((t) => t.is_active !== false)));
        setSearchableCharacteristics(
          toOptions(characteristicsRes.data?.data as Characteristic[]).filter(
            ({ name }) => !filterCharacteristics || filterCharacteristics.includes(name),
          ),
        );
      } catch (error) {
        console.error("Erro ao carregar os filtros", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFilterOptions();
  }, [filterCharacteristics]);

  // Aberta já filtrada, a listagem não passa pelos produtos sem filtro.
  const openedFiltered = useRef(Object.values(previousUrl.current).some(Boolean));
  useEffect(() => {
    if (!openedFiltered.current) return;
    dashboardApi
      .getProducts({ page: 1, limit: pageSize })
      .then((response) => setUnfilteredProducts(readProductPage(response.data).products))
      .catch((error) => console.error("Erro ao carregar as sugestões dos filtros", error));
  }, [pageSize]);

  useEffect(() => {
    const hasFilters =
      Boolean(brandId) ||
      Boolean(categoryId) ||
      Boolean(search) ||
      Boolean(tagId) ||
      characteristicFilters.length > 0 ||
      price !== null;

    // Filtros trocados durante a busca: a resposta antiga não pode cobrir a nova.
    let outdated = false;

    const fetchProducts = async () => {
      setFetching(true);
      try {
        const response = hasFilters
          ? await dashboardApi.filterProducts({
              page,
              limit: pageSize,
              ...(brandId && { brand_id: brandId }),
              ...(categoryId && { category_id: categoryId }),
              ...(search && { name: search }),
              ...(price && { min_price: price[0], max_price: price[1] }),
              ...(characteristicFilters.length && { characteristics: characteristicFilters }),
              ...(tagId && { tag_id: tagId }),
            })
          : await dashboardApi.getProducts({ page, limit: pageSize });

        const result = readProductPage(response.data);
        if (!hasFilters) setUnfilteredProducts(result.products);
        if (outdated) return;
        setProducts(result.products);
        setTotal(result.total);

        // Com o filtro de preço ligado, o maior preço é o do próprio filtro.
        if (!price) setMaxPrice(Math.max(result.maxPrice, minPriceLimit));
      } catch (error) {
        console.error("Erro ao buscar produtos", error);
      } finally {
        if (!outdated) setFetching(false);
      }
    };

    fetchProducts();
    return () => {
      outdated = true;
    };
  }, [
    brandId,
    categoryId,
    search,
    characteristicFilters,
    tagId,
    price,
    page,
    pageSize,
    minPriceLimit,
  ]);

  const visibleProducts = useMemo(() => {
    const compare = sortOptions.find((option) => option.value === sort)?.compare;
    return compare ? [...products].sort(compare) : products;
  }, [products, sort, sortOptions]);

  const characteristicOptions = useMemo(
    () =>
      searchableCharacteristics.map(({ id, name }) => {
        const values = unfilteredProducts.flatMap((product) =>
          product.characteristics.filter((c) => c.name === name && c.value).map((c) => c.value),
        );
        return { id, name, values: [...new Set(values)].sort() };
      }),
    [searchableCharacteristics, unfilteredProducts],
  );

  const clearFilters = () => {
    setSelected({ search: "", categoryId: "", brandId: "", tagId: "", characteristics: {} });
    setPrice(null);
    setPage(1);
  };

  return (
    <ProductList
      products={visibleProducts}
      total={total}
      loading={loading}
      fetching={fetching}
      filters={{ ...selected, priceRange: [minSelected, maxSelected] }}
      filterOptions={{ categories, brands, tags, characteristics: characteristicOptions, maxPrice }}
      onFilterChange={updateFilters}
      onClearFilters={clearFilters}
      sort={sort}
      sortOptions={sortOptions}
      onSortChange={setSort}
      page={page}
      totalPages={Math.max(1, Math.ceil(total / pageSize))}
      onPageChange={setPage}
    />
  );
};

export default ProductListPage;
