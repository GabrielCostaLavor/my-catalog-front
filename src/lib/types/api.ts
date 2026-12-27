// Base API Response
export interface ApiResponse {
  status: number;
  message: string;
  data?: any;
}

export interface Characteristic {
  id: string;
  name: string;
  value_type?: string;
  is_required?: boolean;
  is_search?: boolean;
  is_active?: boolean;
  created_at?: string;
  products?: any[];
}

export interface CharacteristicResponse extends ApiResponse {
  data?: Characteristic | Characteristic[];
}

export interface UserResponse extends ApiResponse {
  data?: any;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Model {
  id: string;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Tag {
  id: string;
  name: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProductCharacteristicValue {
  id: string;
  product_id: string;
  characteristic_id: string;
  value: string;
  characteristic: {
    id: string;
    name: string;
    is_required: boolean;
    is_search: boolean;
    created_at: string;
    updated_at: string;
  };
}

export interface ProductCategory {
  id: string;
  product_id: string;
  category_id: string;
  category: Category;
}

export interface ProductTag {
  id: string;
  product_id: string;
  tag_id: string;
  tag: Tag;
}

export interface ProductModel {
  id: string;
  product_id: string;
  model_id: string;
  created_at: string;
  updated_at: string;
  model: Model;
}

export interface ProductBrand {
  id: string;
  product_id: string;
  brand_id: string;
  created_at: string;
  updated_at: string;
  brand: Brand;
}

export interface IProduct {
  id: string;
  name: string;
  slug: string;
  description?: string;
  price: number | null;
  special_price: number | null;
  options: string[];
  model_id: string | null;
  brand_id: string | null;
  created_at: string;
  updated_at: string;
  brand?: Brand;
  model?: Model;
  categories: ProductCategory[];
  tags: ProductTag[];
  characteristics: ProductCharacteristicValue[];
  product_models: ProductModel[];
  product_brands: ProductBrand[];
  product_related: any[];
  product_attachements: IProduct_attachements[]
}

export interface IProduct_attachements{
  is_default: boolean,
  attachement: IAttachment
}

export interface IAttachment {
  id: string,
  media_url: string,
  thumbnail: string,
  type: string
}

export interface PaginatedData<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  maxPrice?: number;
}

export interface GetProductsResponse extends ApiResponse {
  data: PaginatedData<IProduct>;
}

export interface GetProductResponse extends ApiResponse {
  data: IProduct;
}

export interface GetCategoriesResponse extends ApiResponse {
  data: PaginatedData<Category>;
}

export interface GetCategoryResponse extends ApiResponse {
  data: Category;
}

export interface GetBrandsResponse extends ApiResponse {
  data: PaginatedData<Brand>;
}

export interface GetBrandResponse extends ApiResponse {
  data: Brand;
}

export interface GetModelsResponse extends ApiResponse {
  data: PaginatedData<Model>;
}

export interface GetModelResponse extends ApiResponse {
  data: Model;
}

export interface GetTagsResponse extends ApiResponse {
  data: PaginatedData<Tag>;
}

export interface GetTagResponse extends ApiResponse {
  data: Tag;
}

// Storage
export interface UploadFileData {
  key: string;
  url: string;
  contentType: string;
}

export interface UploadFileResponse extends ApiResponse {
  data: UploadFileData;
}
