import type { ComponentType, ReactNode } from "react";

/** Produto pronto para exibir: sem nulos nas listas e com as imagens já com a URL completa. */
export interface StoreProduct {
  id: string;
  /** Vai no link da página do produto (é o id, quando o produto não tem slug). */
  slug: string;
  name: string;
  description: string | null;
  /** Preço de tabela. 0 = sob consulta. */
  price: number;
  /** Promocional, se houver; senão, o de tabela. */
  finalPrice: number;
  /** Imagem principal, ou "" se não tem. */
  image: string;
  images: string[];
  brand: string | null;
  model: string | null;
  categoryIds: string[];
  categories: { id: string; name: string }[];
  tags: { id: string; name: string }[];
  characteristics: { id: string; name: string; value: string }[];
  options: string[];
  /** Data de cadastro (ISO). */
  createdAt: string;
}

/** Categoria ou marca, com a quantidade de produtos. */
export interface StoreGroup {
  id: string;
  name: string;
  /** URL completa, ou "" se não tem. */
  image: string;
  count: number;
}

export interface StoreBanner {
  id: string;
  /** "video" ou imagem. */
  type: string;
  mediaUrl: string | null;
  title: string | null;
  description: string | null;
  link: string | null;
}

export interface LayoutProps {
  children: ReactNode;
  className?: string;
}

export interface HomeProps {
  banners: StoreBanner[];
  categories: StoreGroup[];
  brands: StoreGroup[];
  products: StoreProduct[];
}

export interface ProductFilters {
  search: string;
  /** "" = todas. Vale também para marca e tag. */
  categoryId: string;
  brandId: string;
  tagId: string;
  /** Valor escolhido por nome da característica. */
  characteristics: Record<string, string>;
  priceRange: [number, number];
}

export interface ProductFilterOptions {
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
  tags: { id: string; name: string }[];
  /** `values` vazio = sem sugestões, o cliente digita o valor. */
  characteristics: { id: string; name: string; values: string[] }[];
  maxPrice: number;
}

export interface SortOption {
  value: string;
  label: string;
  /** Sem ela, fica a ordem que veio da API. */
  compare?: (a: StoreProduct, b: StoreProduct) => number;
}

export interface ProductListProps {
  /** Produtos da página atual, já filtrados e ordenados. */
  products: StoreProduct[];
  total: number;
  /** Carregando as opções de filtro, na abertura da página. */
  loading: boolean;
  /** Buscando produtos. */
  fetching: boolean;
  filters: ProductFilters;
  filterOptions: ProductFilterOptions;
  onFilterChange: (changes: Partial<ProductFilters>) => void;
  onClearFilters: () => void;
  sort: string;
  sortOptions: SortOption[];
  onSortChange: (sort: string) => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export interface ProductDetailProps {
  /** null com `loading` false = o produto não existe. */
  product: StoreProduct | null;
  related: StoreProduct[];
  loading: boolean;
}

/**
 * O que cada pasta de `templates` precisa exportar. As páginas em `pages/store`
 * buscam os dados e entregam prontos; o template só cuida do visual.
 */
export interface StoreTemplate {
  /** Cabeçalho e rodapé em volta do conteúdo. */
  Layout: ComponentType<LayoutProps>;
  Home: ComponentType<HomeProps>;
  ProductList: ComponentType<ProductListProps>;
  ProductDetail: ComponentType<ProductDetailProps>;
  About: ComponentType;
  /** Carrinho (/carrinho). Sem ele, a rota leva para a listagem. */
  Cart?: ComponentType;
  /** Ordenações da listagem. A primeira é a inicial. */
  sortOptions: SortOption[];
  /** Características que viram filtro. Sem isso, todas as marcadas como pesquisáveis. */
  filterCharacteristics?: string[];
  /** Produtos por página na listagem. Padrão: 12. */
  pageSize?: number;
  /** O limite do filtro de preço nunca fica abaixo disto. */
  minPriceLimit?: number;
}
