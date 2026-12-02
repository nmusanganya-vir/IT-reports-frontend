import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Chantier } from '@/types';

export function useChantiers() {
  return useQuery<Chantier[]>({
    queryKey: ['chantiers'],
    queryFn: async () => {
      const { data } = await api.get('/chantiers');
      return data;
    },
  });
}

export function useCreateChantier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await api.post('/chantiers', payload);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['chantiers'] }),
  });
}

export function useUpdateChantier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      const { data } = await api.patch(`/chantiers/${id}`, payload);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['chantiers'] }),
  });
}

export function useDeleteChantier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/chantiers/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['chantiers'] }),
  });
}