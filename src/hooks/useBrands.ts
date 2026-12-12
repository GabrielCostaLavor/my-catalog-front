import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api';

export const useBrands = (params?: { page?: number; limit?: number }) => {
  return useQuery({
    queryKey: ['brands', params],
    queryFn: async () => {
      const response = await dashboardApi.getBrands(params);
      return response.data;
    },
    staleTime: 5 * 1000,
    refetchOnMount: "always",
    refetchInterval: 30 * 1000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};

export const useBrand = (id: string) => {
  return useQuery({
    queryKey: ['brands', id],
    queryFn: async () => {
      const response = await dashboardApi.getBrand(id);
      return response.data;
    },
    enabled: !!id,
    staleTime: 60 * 1000,
    
  });
};
