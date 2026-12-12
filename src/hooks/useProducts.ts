import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api';

export const useProducts = (params?: { page?: number; limit?: number }) => {
  return useQuery({
    queryKey: ['products', params],
    queryFn: async () => {
      const response = await dashboardApi.getProducts(params);
      return response.data;
    },
    staleTime: 5 * 1000,
    refetchOnMount: "always",
    refetchInterval: 30 * 1000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};

export const useProduct = (id: string) => {
  return useQuery({
    queryKey: ['products', id],
    queryFn: async () => {
      const response = await dashboardApi.getProduct(id);
      return response.data;
    },
    enabled: !!id,
    staleTime: 60 * 1000,
    
  });
};
