'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useMemo, useState } from 'react';
import { useRapports, useDeleteRapport } from '@/hooks/useRapports';
import { MaterielUsageSummary } from '@/components/MaterielUsageSummary';
import { useGetProfiles } from '@/hooks/useProfiles';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, Eye, Trash2, Loader2, RefreshCw, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const statutColor: Record<string, string> = {
  termine: 'bg-green-100 text-green-800',
  en_cours: 'bg-blue-100 text-blue-800',
  bloque: 'bg-red-100 text-red-800',
};

export default function RapportsPage() {
  const { user } = useAuth();
  const canCreate = user?.role === 'admin' || user?.role === 'technicien';
  const isAdmin = user?.role === 'admin';

  const { data: rapports, isLoading, refetch, isFetching } = useRapports();
  const deleteMutation = useDeleteRapport();

  const [deleteTarget, setDeleteTarget] = useState<{ id: string } | null>(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [personFilter, setPersonFilter] = useState('all');

  const users = useGetProfiles().data;

  const authors = useMemo(() => {
    const authorsById = new Map<string, { id: string; name: string }>();

    (users ?? []).forEach((user) => {
      authorsById.set(user.id, { id: user.id, name: `${user.prenom} ${user.nom}` });
    });

    return Array.from(authorsById.values()).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  }, [users]);

  const filteredRapports = useMemo(
    () => (rapports ?? []).filter((rapport) =>
      (statusFilter === 'all' || rapport.statut === statusFilter) &&
      (personFilter === 'all' || rapport.auteur?.id === personFilter)
    ),
    [rapports, statusFilter, personFilter]
  );

  const hasActiveFilters = statusFilter !== 'all' || personFilter !== 'all';

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success('Rapport archivé (soft delete)');
      setDeleteTarget(null);
    } catch (error) {
      const message = (error as { response?: { data?: { error?: string } } }).response?.data?.error;
      toast.error(message || 'Erreur lors de la suppression');
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Rapports journaliers</h1>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">Consultez et soumettez les rapports d&apos;intervention.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching} className="gap-2">
            <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} /> Actualiser
          </Button>

          {canCreate && (
            <Link href="/dashboard/rapports/nouveau">
              <Button className="gap-2">
                <PlusCircle className="h-4 w-4" /> Nouveau Rapport
              </Button>
            </Link>
          )}
        </div>
      </div>

      <MaterielUsageSummary />

      <section aria-label="Filtres des rapports" className="rounded-xl border bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
          <div className="space-y-2">
            <label htmlFor="report-status-filter" className="text-sm font-medium text-slate-700">Statut</label>
            <Select
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value ?? 'all')}
              items={[
                { value: 'all', label: 'Tous les statuts' },
                { value: 'en_cours', label: 'En cours' },
                { value: 'termine', label: 'Terminé' },
                { value: 'bloque', label: 'Bloqué' },
              ]}
            >
              <SelectTrigger id="report-status-filter" className="w-full bg-white">
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="en_cours">En cours</SelectItem>
                <SelectItem value="termine">Terminé</SelectItem>
                <SelectItem value="bloque">Bloqué</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label htmlFor="report-person-filter" className="text-sm font-medium text-slate-700">Personne</label>
            <Select
              value={personFilter}
              onValueChange={(value) => setPersonFilter(value ?? 'all')}
              items={[
                { value: 'all', label: 'Toutes les personnes' },
                ...authors.map((author) => ({ value: author.id, label: author.name })),
              ]}
            >
              <SelectTrigger id="report-person-filter" className="w-full bg-white">
                <SelectValue placeholder="Toutes les personnes" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="all">Toutes les personnes</SelectItem>
                {authors.map((author) => (
                <SelectItem key={author.id} value={author.id} label={author.name}>
                  {author.name}
                </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full gap-2 lg:w-auto"
            disabled={!hasActiveFilters}
            onClick={() => { setStatusFilter('all'); setPersonFilter('all'); }}
          >
            <X className="size-4" /> Réinitialiser
          </Button>
        </div>
        {!isLoading && (
          <p className="mt-4 text-sm text-slate-500" aria-live="polite">
            {filteredRapports.length} rapport{filteredRapports.length > 1 ? 's' : ''} affiché{filteredRapports.length > 1 ? 's' : ''}
          </p>
        )}
      </section>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date Exéc.</TableHead>
              <TableHead>Auteur</TableHead>
              <TableHead>Secteur / Chantier</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8">Chargement...</TableCell></TableRow>
            ) : !rapports?.length ? (
              <TableRow><TableCell colSpan={6} className="text-center py-8 text-slate-500">Aucun rapport trouvé.</TableCell></TableRow>
            ) : filteredRapports.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="py-8 text-center text-slate-500">Aucun rapport ne correspond aux filtres sélectionnés.</TableCell></TableRow>
            ) : (
              filteredRapports.map(r => (
                <TableRow key={r.id} className={r.deleted_at ? 'opacity-50 bg-slate-50' : ''}>
                  <TableCell className="font-medium whitespace-nowrap">
                    {format(new Date(r.date_execution), 'dd MMM yyyy', { locale: fr })}
                    {r.deleted_at && <Badge variant="outline" className="ml-2 text-[10px]">Archivé</Badge>}
                  </TableCell>
                  <TableCell className="text-sm">{r.auteur?.prenom} {r.auteur?.nom}</TableCell>
                  <TableCell>
                    <div className="font-medium text-slate-800">{r.secteur?.nom}</div>
                    <div className="text-xs text-slate-500">{r.chantier?.titre || <span className="italic">Hors chantier</span>}</div>
                  </TableCell>
                  <TableCell>
                    <Badge className={statutColor[r.statut]}>
                      {r.statut === 'en_cours' ? 'En cours' : r.statut === 'termine' ? 'Terminé' : 'Bloqué'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm capitalize">{r.type}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/dashboard/rapports/${r.id}`}
                        aria-label="Voir le rapport"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-accent hover:text-accent-foreground"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      {isAdmin && !r.deleted_at && (
                        <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(r)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        </div>
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Archiver ce rapport ?</AlertDialogTitle>
            <AlertDialogDescription>
              Le rapport sera masqué pour les techniciens mais restera visible pour les administrateurs (soft delete).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); handleDelete(); }} disabled={deleteMutation.isPending} className="bg-destructive text-white">
              {deleteMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Archiver
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
