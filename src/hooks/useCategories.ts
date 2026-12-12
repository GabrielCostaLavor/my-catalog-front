import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api';

export const useCategories = (params?: { page?: number; limit?: number }) => {
  return useQuery({
    queryKey: ['categories', params],
    queryFn: async () => {
      const response = await dashboardApi.getCategories(params);
      return response.data;
    },
    staleTime: 5 * 1000,
    refetchOnMount: "always",
    refetchInterval: 30 * 1000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};

export const useCategory = (id: string) => {
  return useQuery({
    queryKey: ['categories', id],
    queryFn: async () => {
      const response = await dashboardApi.getCategory(id);
      return response.data;
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    
  });
};
