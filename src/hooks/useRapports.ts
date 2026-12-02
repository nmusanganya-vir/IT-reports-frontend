import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Rapport } from '@/types';

export function useRapports() {
  return useQuery<Rapport[]>({
    queryKey: ['rapports'],
    queryFn: async () => {
      const { data } = await api.get('/rapports');
      return data;
    },
  });
}

export function useRapport(id: string) {
  return useQuery<any>({
    queryKey: ['rapport', id],
    queryFn: async () => {
      const { data } = await api.get(`/rapports/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateRapport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post('/rapports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rapports'] }),
  });
}

export function useDeleteRapport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/rapports/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rapports'] }),
  });
}