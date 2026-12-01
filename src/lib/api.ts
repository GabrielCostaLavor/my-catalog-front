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

const API_BASE_URL = import.meta.env.VITE_API_BASE;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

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

  // Users
  getUsers: () => api.get('/users'),
  getUserByToken: () => api.get('/users/token'),
  updateUser: (id: string, data: any) => api.put(`/users/${id}`, data),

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
