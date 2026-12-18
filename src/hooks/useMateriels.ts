import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Materiel, MaterielUsageSummary } from '@/types';

export function useMateriels() {
  return useQuery<Materiel[]>({
    queryKey: ['materiels'],
    queryFn: async () => {
      const { data } = await api.get('/materiels');
      return data;
    },
  });
}

export function useMaterielUsage(date_debut: string, date_fin: string, enabled: boolean) {
  return useQuery<MaterielUsageSummary[]>({
    queryKey: ['materiels-consommation', date_debut, date_fin],
    queryFn: async () => {
      const { data } = await api.get('/materiels/consommation', {
        params: { date_debut, date_fin },
      });
      return data;
    },
    enabled,
  });
}
