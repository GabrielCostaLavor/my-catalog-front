import axios from 'axios';
import type { 
  GetProductResponse, 
  GetProductsResponse, 
  UploadFileResponse,
  GetCategoriesResponse,
  GetCategoryResponse,
  Category,
  GetBrandsResponse,
  GetBrandResponse,
  Brand,
  GetModelsResponse,
  GetModelResponse,
  Model,
  GetTagsResponse,
  GetTagResponse,
  Tag,
} from '@/lib/types/api';
import { resolvePublicCompany } from '@/shared/lib/public-company';
import { getPreviewCompanyId } from '@/shared/lib/store-preview';

const API_BASE_URL = import.meta.env.VITE_API_BASE;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/** Mesma chave usada por src/shared/lib (sessão do painel). */
const AUTH_TOKEN_KEY = 'auth_token';

/** Telas do painel usam a empresa da sessão; o resto do site é a vitrine. */
const isPanelPath = () =>
  /^\/(dashboard|admin|select-workspace)(\/|$)/.test(window.location.pathname);

api.interceptors.request.use(async (config) => {
  if (isPanelPath()) {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  }
  // Pré-visualização das configurações: a empresa que está sendo editada.
  const previewCompanyId = getPreviewCompanyId();
  if (previewCompanyId) {
    config.headers['x-company-id'] = previewCompanyId;
    return config;
  }
  // Vitrine: espera a empresa do site (ver resolvePublicCompany) para nenhuma
  // requisição sair com a empresa errada.
  const company = await resolvePublicCompany().catch(() => null);
  if (company) {
    config.headers['x-company-id'] = String(company.id);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && isPanelPath()) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      window.location.href = window.location.pathname.startsWith('/admin')
        ? '/login-admin'
        : '/login';
    }
    return Promise.reject(error);
  },
);

export default api;

// API functions for dashboard data
export const dashboardApi = {
  // Auth
  login: (credentials: { email: string; password: string }) =>
    api.post('/api/auth/login', credentials),

  // Products
  getProducts: (params?: { page?: number; limit?: number }) =>
    api.get<GetProductsResponse>('/api/products', { params }),
  getProduct: (id: string) => api.get<GetProductResponse>(`/api/products/${id }`),
  createProduct: (data: any) => api.post('/api/products', data),
  updateProduct: (id: string, data: any) => api.patch(`/api/products/${id}`, data),
  deleteProduct: (id: string) => api.delete(`/api/products/${id}`),
  filterProducts: (params: any) => api.post('/api/products/filter', params),

  // Brands
  getBrands: (params?: { page?: number; limit?: number }) =>
    api.get<GetBrandsResponse>('/api/brands', { params }),
  getBrand: (id: string) => api.get<GetBrandResponse>(`/api/brands/${id}`),
  createBrand: (data: Partial<Brand>) => api.post('/api/brands', data),
  updateBrand: (id: string, data: Partial<Brand>) => api.patch(`/api/brands/${id}`, data),
  deleteBrand: (id: string) => api.delete(`/api/brands/${id}`),

  // Categories
  getCategories: (params?: { page?: number; limit?: number }) =>
    api.get<GetCategoriesResponse>('/api/categories', { params }),
  getCategory: (id: string) => api.get<GetCategoryResponse>(`/api/categories/${id}`),
  createCategory: (data: Partial<Category>) => api.post('/api/categories', data),
  updateCategory: (id: string, data: Partial<Category>) => api.patch(`/api/categories/${id}`, data),
  deleteCategory: (id: string) => api.delete(`/api/categories/${id}`),

  // Models
  getModels: (params?: { page?: number; limit?: number }) =>
    api.get<GetModelsResponse>('/api/models', { params }),
  getModel: (id: string) => api.get<GetModelResponse>(`/api/models/${id}`),
  createModel: (data: Partial<Model>) => api.post('/api/models', data),
  updateModel: (id: string, data: Partial<Model>) => api.put(`/api/models/${id}`, data),
  deleteModel: (id: string) => api.delete(`/api/models/${id}`),
  searchModels: (name: string) => api.get(`/api/models/search?name=${encodeURIComponent(name)}`),

  // Tags
  getTags: (params?: { page?: number; limit?: number }) =>
    api.get<GetTagsResponse>('/api/tags', { params }),
  getTag: (id: string) => api.get<GetTagResponse>(`/api/tags/${id}`),
  searchTags: (name: string) => api.get(`/api/tags/search?name=${name}`),
  createTag: (data: Partial<Tag>) => api.post('/api/tags', data),
  updateTag: (id: string, data: Partial<Tag>) => api.patch(`/api/tags/${id}`, data),
  deleteTag: (id: string) => api.delete(`/api/tags/${id}`),

  // Characteristics
  getCharacteristics: () => api.get('/api/characteristic'),
  getCharacteristic: (id: string) => api.get(`/api/characteristic/${id}`),
  searchCharacteristics: (name: string) => api.get(`/api/characteristic/search?name=${encodeURIComponent(name)}`),
  createCharacteristic: (data: any) => api.post('/api/characteristic', data),
  updateCharacteristic: (id: string, data: any) => api.patch(`/api/characteristic/${id}`, data),
  deleteCharacteristic: (id: string) => api.delete(`/api/characteristic/${id}`),
  getSearchableCharacteristics: () => api.get('/api/characteristic', { params: { is_search: true } }),

  // Users (da empresa atual)
  getUsers: (params?: { searchParam?: string; pageNumber?: string }) =>
    api.get('/api/users', { params }),
  getAssignableRoles: () => api.get('/api/users/roles'),
  createUser: (data: { name: string; email: string; password: string; roleId: number }) =>
    api.post('/api/users', data),
  updateUser: (id: number | string, data: any) => api.put(`/api/users/${id}`, data),
  deleteUser: (id: number | string) => api.delete(`/api/users/${id}`),

  // Platform Settings
  getPlatformSettings: () => api.get('/api/platform/settings'),
  updatePlatformSettings: (data: any) => api.patch('/api/platform/settings', data),

  // Public
  getPublicBanners: () => api.get('/api/public/platform/banners'),
  getPublicCategories: () => api.get('/api/categories/public'),
  getPublicBrands: () => api.get('/api/brands/public'),
  getPublicPlatformInfo: () => api.get('/api/public/platform/info'),
  getPublicGoogleTagId: () => api.get('/api/public/platform/gtm-id'),

  // Public Products
  getProductBySlug: (slug: string) => api.get(`/api/products/slug/${slug}`),
  searchProducts: (name: string) => api.get(`/api/products/search?name=${encodeURIComponent(name)}`),

  // Clients
  createClient: (data: any) => api.post('/api/clients', data),
  getClients: () => api.get('/api/clients'),
  getClientRequests: () => api.get('/api/clients/requests'),
  updateClientRequestStatus: (id: string, status: string) =>
    api.patch(`api/clients/requests/${id}/status`, { status }),

  // Budgets
  getBudgets: () => api.get('/api/budgets'),
  createBudget: (data: any) => api.post('/api/budgets', data),
  updateBudgetStatus: (id: string, status: string) => api.patch(`/api/budgets/${id}/status`, { status }),

  // Sales
  getSales: () => api.get('/api/sales'),
  getSale: (id: string) => api.get(`/api/sales/${id}`),
  createSale: (data: any) => api.post('/api/sales', data),

  // Analytics
  getAnalyticsMetrics: () => api.get('/api/analytics/metrics'),

  // File Upload
  uploadFile: (formData: FormData) => {
    return api.post<UploadFileResponse>('/api/storage/upload', formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
};
