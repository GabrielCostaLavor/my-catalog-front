export const CATALOG_RESOURCES = [
    "products",
    "categories",
    "brands",
    "models",
    "tags",
    "characteristics",
] as const;

export type CatalogResource = (typeof CATALOG_RESOURCES)[number];

export const isCatalogResource = (value: string | undefined): value is CatalogResource =>
    !!value && (CATALOG_RESOURCES as readonly string[]).includes(value);

interface BaseRow {
    id: string;
    name: string;
    companyId: number;
    companyName: string | null;
    createdAt: string;
}

export interface ProductRow extends BaseRow {
    slug: string;
    price: number;
    specialPrice: number | null;
    model: string | null;
    brand: string | null;
    categories: string[];
    tags: string[];
    image: string | null;
}

export interface CategoryRow extends BaseRow {
    slug: string;
    description: string | null;
    brands: string[];
    products: number;
}

export interface BrandRow extends BaseRow {
    slug: string;
    categories: string[];
    models: number;
}

export interface ModelRow extends BaseRow {
    slug: string;
    brand: string | null;
    products: number;
}

export interface TagRow extends BaseRow {
    products: number;
}

export interface CharacteristicRow extends BaseRow {
    isSearch: boolean;
    isRequired: boolean;
    products: number;
}

export interface CatalogRowMap {
    products: ProductRow;
    categories: CategoryRow;
    brands: BrandRow;
    models: ModelRow;
    tags: TagRow;
    characteristics: CharacteristicRow;
}

export type CatalogSummary = Record<CatalogResource, number>;

export interface CatalogCompany {
    id: number;
    name: string | null;
}

export interface ApiResponse<T> {
    status: number;
    message: string;
    data?: T;
}

export interface CatalogPage<T> {
    items: T[];
    count: number;
    hasMore: boolean;
}
