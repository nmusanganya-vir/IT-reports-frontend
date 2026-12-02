'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useChantiers, useCreateChantier, useUpdateChantier, useDeleteChantier } from '@/hooks/useChantiers';
import { Chantier } from '@/types';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { PlusCircle, Trash2, Pencil, Briefcase, Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { ChantierForm } from '@/components/ChantierForm';
import { ChantierStatusBadge } from '@/components/ChantierStatusBadge';
import { PrioriteBadge } from '@/components/PrioriteBadge';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function ChantiersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const { data: chantiers, isLoading, refetch, isFetching } = useChantiers();
  const createMutation = useCreateChantier();
  const updateMutation = useUpdateChantier();
  const deleteMutation = useDeleteChantier();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Chantier | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Chantier | null>(null);

  const handleCreate = async (payload: any) => {
    try {
      await createMutation.mutateAsync(payload);
      toast.success('Chantier créé avec succès');
      setIsCreateOpen(false);
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Impossible de créer le chantier');
    }
  };

  const handleUpdate = async (payload: any) => {
    if (!editTarget) return;
    try {
      await updateMutation.mutateAsync({ id: editTarget.id, payload });
      toast.success('Chantier mis à jour');
      setEditTarget(null);
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Impossible de mettre à jour le chantier');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`Chantier "${deleteTarget.titre}" supprimé`);
      setDeleteTarget(null);
    } catch (e: any) {
      toast.error(e.response?.data?.error || 'Erreur lors de la suppression');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Chantiers</h1>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">Suivez les interventions de moyenne et grande échelle.</p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0">
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching} className="w-full gap-2 sm:w-auto">
            <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} /> Actualiser
          </Button>

          {isAdmin && (
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <Button className="w-full gap-2 sm:w-auto" onClick={() => setIsCreateOpen(true)}>
                <PlusCircle className="h-4 w-4" /> Nouveau Chantier
              </Button>
              <DialogContent className="max-h-[90dvh] w-[calc(100vw-2rem)] overflow-y-auto bg-white sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Créer un nouveau chantier</DialogTitle>
                </DialogHeader>
                <ChantierForm onSubmit={handleCreate} isSubmitting={createMutation.isPending} />
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <div className="hidden overflow-hidden rounded-lg border bg-white shadow-sm md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Chantier</TableHead>
              <TableHead>Responsable</TableHead>
              <TableHead>Période</TableHead>
              <TableHead>Localisation</TableHead>
              <TableHead>Priorité</TableHead>
              <TableHead>Statut</TableHead>
              {isAdmin && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={isAdmin ? 7 : 6} className="text-center py-8 text-slate-500">Chargement...</TableCell></TableRow>
            ) : !chantiers?.length ? (
              <TableRow><TableCell colSpan={isAdmin ? 7 : 6} className="text-center py-8 text-slate-500">Aucun chantier trouvé.</TableCell></TableRow>
            ) : (
              chantiers?.map(c => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">
                    <Link href={`/dashboard/chantiers/${c.id}`} aria-label={`Afficher les rapports du chantier ${c.titre}`} className="group flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                      <Briefcase className="h-4 w-4 shrink-0 text-slate-400" />
                      <div>
                        <div className="text-slate-900 group-hover:text-primary group-hover:underline">{c.titre}</div>
                        {c.description && <div className="text-xs text-slate-500 line-clamp-1 max-w-xs">{c.description}</div>}
                      </div>
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm">
                    {c.responsable ? `${c.responsable.prenom} ${c.responsable.nom}` : '-'}
                  </TableCell>
                  <TableCell className="text-xs text-slate-600 whitespace-nowrap">
                    {format(new Date(c.date_debut), 'dd MMM yyyy', { locale: fr })}
                    {c.date_fin && <> → {format(new Date(c.date_fin), 'dd MMM yyyy', { locale: fr })}</>}
                  </TableCell>
                  <TableCell className="text-xs">
                    {c.secteur ? (
                      <div>
                        <div className="font-medium text-slate-800">{c.secteur.nom}</div>
                        <div className="text-slate-500">{c.site?.nom ?? 'Tout le secteur'}</div>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Général</span>
                    )}
                  </TableCell>
                  <TableCell><PrioriteBadge priorite={c.priorite} /></TableCell>
                  <TableCell><ChantierStatusBadge statut={c.statut_effectif ?? c.statut} /></TableCell>
                  {isAdmin && (
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" aria-label={`Modifier ${c.titre}`} onClick={() => setEditTarget(c)}>
                          <Pencil className="h-4 w-4 text-slate-500" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Supprimer ${c.titre}`} onClick={() => setDeleteTarget(c)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-3 md:hidden">
        {isLoading ? (
          <div className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Chargement des chantiers...</div>
        ) : !chantiers?.length ? (
          <div className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Aucun chantier trouvé.</div>
        ) : chantiers.map((chantier) => (
          <article key={chantier.id} className="rounded-xl border bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-2">
                <Link href={`/dashboard/chantiers/${chantier.id}`} aria-label={`Afficher les rapports du chantier ${chantier.titre}`} className="group flex min-w-0 items-start gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <Briefcase className="mt-0.5 size-4 shrink-0 text-slate-400" />
                  <div className="min-w-0">
                    <h2 className="break-words font-semibold text-slate-900 group-hover:text-primary group-hover:underline">{chantier.titre}</h2>
                    {chantier.description && <p className="mt-1 line-clamp-2 break-words text-sm text-slate-500">{chantier.description}</p>}
                  </div>
                </Link>
              </div>
              {isAdmin && (
                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="ghost" size="icon" aria-label={`Modifier ${chantier.titre}`} onClick={() => setEditTarget(chantier)}>
                    <Pencil className="size-4 text-slate-500" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={`Supprimer ${chantier.titre}`} onClick={() => setDeleteTarget(chantier)}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t pt-3">
              <PrioriteBadge priorite={chantier.priorite} />
              <ChantierStatusBadge statut={chantier.statut_effectif ?? chantier.statut} />
            </div>
            <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Responsable</dt>
                <dd className="mt-1 break-words text-slate-700">{chantier.responsable ? `${chantier.responsable.prenom} ${chantier.responsable.nom}` : 'Non défini'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Période</dt>
                <dd className="mt-1 text-slate-700">
                  {format(new Date(chantier.date_debut), 'dd MMM yyyy', { locale: fr })}
                  {chantier.date_fin && <> → {format(new Date(chantier.date_fin), 'dd MMM yyyy', { locale: fr })}</>}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Localisation</dt>
                <dd className="mt-1 break-words text-slate-700">
                  {chantier.secteur ? `${chantier.secteur.nom} · ${chantier.site?.nom ?? 'Tout le secteur'}` : 'Général'}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>

      {/* Modale Édition */}
      <Dialog open={!!editTarget} onOpenChange={(o) => !o && setEditTarget(null)}>
        <DialogContent className="max-h-[90dvh] w-[calc(100vw-2rem)] overflow-y-auto bg-white sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Modifier le chantier</DialogTitle>
          </DialogHeader>
          {editTarget && (
            <ChantierForm initial={editTarget} onSubmit={handleUpdate} isSubmitting={updateMutation.isPending} />
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation suppression */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le chantier <strong className="text-slate-900">{deleteTarget?.titre}</strong> ?
              <br />
              <span className="text-destructive text-xs mt-2 block">⚠ Cette action ne peut pas être annulée.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleDelete(); }}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleteMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
