import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Secteur } from '@/types';

export function useSecteurs() {
  return useQuery<Secteur[]>({
    queryKey: ['secteurs'],
    queryFn: async () => {
      const { data } = await api.get('/secteurs');
      return data;
    },
  });
}

export function useCreateSecteur() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newSecteur: Partial<Secteur>) => {
      const { data } = await api.post('/secteurs', newSecteur);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['secteurs'] });
    },
  });
}

export function useDeleteSecteur() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/secteurs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['secteurs'] });
    },
  });
}

export function useUpdateSecteur() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updatedSecteur: Secteur) => {
      const { data } = await api.patch(`/secteurs/${updatedSecteur.id}`, updatedSecteur);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['secteurs'] });
    },
  });
}