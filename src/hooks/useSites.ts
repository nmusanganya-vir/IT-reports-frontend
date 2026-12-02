import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Site } from '@/types';

export function useSites(secteurId?: string) {
  return useQuery<Site[]>({
    queryKey: ['sites', secteurId],
    queryFn: async () => {
      const url = secteurId ? `/sites?secteur_id=${secteurId}` : '/sites';
      const { data } = await api.get(url);
      return data;
    },
  });
}

export function useCreateSite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newSite: Partial<Site>) => {
      const { data } = await api.post('/sites', newSite);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sites'] });
    },
  });
}

export function useDeleteSite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/sites/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sites'] });
    },
  });
}

export function useUpdateSite() {
  const queryClient = useQueryClient();
    return useMutation({
    mutationFn: async (updatedSite: Site) => {
      const { data } = await api.patch(`/sites/${updatedSite.id}`, updatedSite);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sites'] });
    },
  });
}