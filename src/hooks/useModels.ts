import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api';

export const useModels = (params?: { page?: number; limit?: number }) => {
  return useQuery({
    queryKey: ['models', params],
    queryFn: async () => {
      const response = await dashboardApi.getModels(params);
      return response.data;
    },
    staleTime: 5 * 1000,
    refetchOnMount: "always",
    refetchInterval: 30 * 1000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};

export const useModel = (id: string) => {
  return useQuery({
    queryKey: ['models', id],
    queryFn: async () => {
      const response = await dashboardApi.getModel(id);
      return response.data;
    },
    enabled: !!id,
    staleTime: 60 * 1000,
    
  });
};
