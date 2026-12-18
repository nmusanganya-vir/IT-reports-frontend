'use client';

import { useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useMaterielUsage } from '@/hooks/useMateriels';

function localDateWithOffset(offsetDays: number) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function MaterielUsageSummary() {
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [periode, setPeriode] = useState<{ date_debut: string; date_fin: string } | null>(null);
  const initializedDateRange = useRef(false);
  const { data, isLoading, isFetching, isError } = useMaterielUsage(
    periode?.date_debut ?? '',
    periode?.date_fin ?? '',
    Boolean(periode),
  );

  const calculateUsage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!dateDebut || !dateFin || dateDebut > dateFin) {
      toast.error('Choisissez une période valide : la date de début doit précéder la date de fin.');
      return;
    }
    setPeriode({ date_debut: dateDebut, date_fin: dateFin });
  };

  const initializeDateRange = () => {
    if (initializedDateRange.current) return;
    initializedDateRange.current = true;
    setDateDebut(localDateWithOffset(-29));
    setDateFin(localDateWithOffset(0));
  };

  return (
    <details onToggle={initializeDateRange} className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 marker:hidden sm:px-5">
        <span>
          <span className="block text-sm font-semibold text-slate-900">Bilan du matériel utilisé</span>
          <span className="mt-1 block text-xs text-slate-500">Total par matériel entre deux dates d’exécution.</span>
        </span>
        <span className="shrink-0 text-xs font-medium text-primary">Afficher</span>
      </summary>

      <div className="space-y-4 border-t border-slate-100 px-4 py-4 sm:px-5">
        <form onSubmit={calculateUsage} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
          <div className="space-y-2">
            <Label htmlFor="materiel-date-debut">Du</Label>
            <Input id="materiel-date-debut" type="date" value={dateDebut} onChange={(event) => setDateDebut(event.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="materiel-date-fin">Au</Label>
            <Input id="materiel-date-fin" type="date" value={dateFin} onChange={(event) => setDateFin(event.target.value)} required />
          </div>
          <Button type="submit" disabled={isFetching} className="gap-2">
            {isFetching && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
            Calculer
          </Button>
        </form>

        {isLoading && <p className="text-sm text-slate-500" aria-live="polite">Calcul de la consommation…</p>}
        {isError && <p className="text-sm text-rose-700" role="alert">Impossible de calculer la consommation sur cette période.</p>}
        {periode && !isLoading && !isError && data?.length === 0 && (
          <p className="rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-500">Aucune consommation de matériel enregistrée sur cette période.</p>
        )}
        {data && data.length > 0 && (
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3" aria-live="polite">
            {data.map((item) => (
              <div key={`${item.materiel_id}-${item.unite}`} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{item.materiel_nom}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{item.nombre_rapports} rapport{item.nombre_rapports > 1 ? 's' : ''}</p>
                </div>
                <p className="shrink-0 text-sm font-semibold tabular-nums text-slate-900">
                  {Number(item.quantite_totale).toLocaleString('fr-FR', { maximumFractionDigits: 3 })} {item.unite === 'metre' ? 'm' : 'pièce(s)'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </details>
  );
}
