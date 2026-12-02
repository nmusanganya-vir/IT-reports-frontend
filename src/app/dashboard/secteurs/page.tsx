'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSecteurs, useCreateSecteur, useDeleteSecteur, useUpdateSecteur } from '@/hooks/useSecteurs';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { PlusCircle, Trash2, Map as MapIcon, Loader2, RefreshCw, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Secteur } from '@/types';

export default function SecteursPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const { data: secteurs, isLoading, refetch, isFetching } = useSecteurs();
  const createMutation = useCreateSecteur();
  const deleteMutation = useDeleteSecteur();
  const updateMutation = useUpdateSecteur();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Secteur | null>(null);
  const [editTarget, setEditTarget] = useState<Secteur | null>(null);
  const [formData, setFormData] = useState({ nom: '', description: '', latitude: '', longitude: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editTarget) {
      // Update existing secteur
      try {
        await updateMutation.mutateAsync({
          ...editTarget,
          nom: formData.nom,
          description: formData.description || undefined,
          latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
          longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
        });
        toast.success('Secteur mis à jour avec succès');
        setIsDialogOpen(false);
        setEditTarget(null);
      } catch (error: any) {
        toast.error(error.response?.data?.error || 'Impossible de mettre à jour le secteur');
      }
    } else {
      // Create new secteur
      try {
        await createMutation.mutateAsync({
          nom: formData.nom,
          description: formData.description || undefined,
          latitude: formData.latitude ? parseFloat(formData.latitude) : undefined,
          longitude: formData.longitude ? parseFloat(formData.longitude) : undefined,
        });
        toast.success('Secteur créé avec succès');
        setIsDialogOpen(false);
        setFormData({ nom: '', description: '', latitude: '', longitude: '' });
      } catch (error: any) {
        toast.error(error.response?.data?.error || 'Impossible de créer le secteur');
      }
    }
  };

  const askDelete = (secteur: Secteur) => {
    setDeleteTarget(secteur);
    setIsConfirmOpen(true);
  };

  const askEdit = (secteur: Secteur) => {
    setEditTarget(secteur);
    setFormData({
      nom: secteur.nom,
      description: secteur.description || '',
      latitude: String(secteur.latitude),
      longitude: String(secteur.longitude)
    });
    setIsDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`Secteur "${deleteTarget.nom}" supprimé`);
      setIsConfirmOpen(false);
      setDeleteTarget(null);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erreur lors de la suppression');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Secteurs</h1>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">Gérez les zones d'intervention de l'équipe.</p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0">
          {/* Bouton Actualiser */}
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
            className="w-full gap-2 sm:w-auto"
          >
            <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} />
            Actualiser
          </Button>

          {isAdmin && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger
                render={
                  <Button className="w-full gap-2 sm:w-auto">
                    <PlusCircle className="h-4 w-4" /> Nouveau Secteur
                  </Button>
                }
              />
              <DialogContent className="max-h-[90dvh] w-[calc(100vw-2rem)] overflow-y-auto bg-white sm:max-w-xl">
                <DialogHeader>
                  <DialogTitle>Créer un nouveau secteur</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>Nom du secteur *</Label>
                    <Input required value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} placeholder="Ex: Secteur Nord" />
                  </div>
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Détails du secteur..." />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Latitude</Label>
                      <Input type="number" step="any" value={formData.latitude} onChange={e => setFormData({...formData, latitude: e.target.value})} placeholder="48.8566" />
                    </div>
                    <div className="space-y-2">
                      <Label>Longitude</Label>
                      <Input type="number" step="any" value={formData.longitude} onChange={e => setFormData({...formData, longitude: e.target.value})} placeholder="2.3522" />
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                    {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Enregistrer
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <div className="hidden overflow-hidden rounded-lg border bg-white shadow-sm md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Coordonnées</TableHead>
              {isAdmin && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={isAdmin ? 4 : 3} className="text-center py-8 text-slate-500">Chargement...</TableCell></TableRow>
            ) : !secteurs?.length ? (
              <TableRow><TableCell colSpan={isAdmin ? 4 : 3} className="text-center py-8 text-slate-500">Aucun secteur trouvé.</TableCell></TableRow>
            ) : (
              secteurs?.map((secteur) => (
                <TableRow key={secteur.id}>
                  <TableCell className="font-medium">
                    <span className="inline-flex items-center gap-2"><MapIcon className="h-4 w-4 text-slate-400" /> {secteur.nom}</span>
                  </TableCell>
                  <TableCell className="text-slate-500">{secteur.description || '-'}</TableCell>
                  <TableCell className="text-sm text-slate-500">
                    {secteur.latitude && secteur.longitude ? `${secteur.latitude}, ${secteur.longitude}` : 'Non défini'}
                  </TableCell>
                  {isAdmin && (
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" aria-label={`Supprimer ${secteur.nom}`} onClick={() => askDelete(secteur)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Modifier ${secteur.nom}`} onClick={() => askEdit(secteur)}>
                        <Pencil className="h-4 w-4 text-slate-600" />
                      </Button>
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
          <div className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Chargement des secteurs...</div>
        ) : !secteurs?.length ? (
          <div className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Aucun secteur trouvé.</div>
        ) : secteurs.map((secteur) => (
          <article key={secteur.id} className="rounded-xl border bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-2">
                <MapIcon className="mt-0.5 size-4 shrink-0 text-slate-400" />
                <h2 className="break-words font-semibold text-slate-900">{secteur.nom}</h2>
              </div>
              {isAdmin && (
                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="ghost" size="icon" aria-label={`Modifier ${secteur.nom}`} onClick={() => askEdit(secteur)}>
                    <Pencil className="size-4 text-slate-600" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={`Supprimer ${secteur.nom}`} onClick={() => askDelete(secteur)}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              )}
            </div>
            <dl className="mt-4 space-y-3 border-t pt-3 text-sm">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Description</dt>
                <dd className="mt-1 break-words text-slate-600">{secteur.description || 'Aucune description'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Coordonnées</dt>
                <dd className="mt-1 break-all text-slate-600">{secteur.latitude && secteur.longitude ? `${secteur.latitude}, ${secteur.longitude}` : 'Non définies'}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>

      {/* AlertDialog de confirmation de suppression */}
      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent className="bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le secteur <strong className="text-slate-900">{deleteTarget?.nom}</strong> ?
              <br />
              <span className="text-destructive text-xs mt-2 block">
                ⚠ Cette action supprimera également tous les sites associés et ne peut plus être annulée.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); confirmDelete(); }}
              disabled={deleteMutation.isPending}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleteMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
