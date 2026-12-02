'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSites, useCreateSite, useDeleteSite } from '@/hooks/useSites';
import { useSecteurs } from '@/hooks/useSecteurs';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, MapPin, Loader2, Trash2, RefreshCw, Pencil, Map} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { Site } from '@/types';
import { useUpdateSite } from '@/hooks/useSites';

export default function SitesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const { data: sites, isLoading: isLoadingSites, refetch, isFetching } = useSites();
  const { data: secteurs } = useSecteurs();
  const createMutation = useCreateSite();
  const deleteMutation = useDeleteSite();
  const updateMutation = useUpdateSite();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Site | null>(null);
  const [editTarget, setEditTarget] = useState<Site | null>(null);
  const [formData, setFormData] = useState({
    nom: '', secteur_id: '', description: '', latitude: '', longitude: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.secteur_id) {
      toast.error('Veuillez sélectionner un secteur');
      return;
    }
    if (editTarget) {
      await handleUpdate(e);
    } else {
      try {
        await createMutation.mutateAsync({
          nom: formData.nom,
          secteur_id: formData.secteur_id,
          description: formData.description || undefined,
          latitude: parseFloat(formData.latitude),
          longitude: parseFloat(formData.longitude),
        });
        toast.success('Site créé avec succès');
        setIsDialogOpen(false);
        setFormData({ nom: '', secteur_id: '', description: '', latitude: '', longitude: '' });
      } catch (error: any) {
        toast.error(error.response?.data?.error || 'Impossible de créer le site');
      }
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    try {
      await updateMutation.mutateAsync({
        ...editTarget,
        id: editTarget.id,
        nom: formData.nom,
        secteur_id: formData.secteur_id,
        description: formData.description || undefined,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
      });
      toast.success('Site mis à jour avec succès');
      setIsDialogOpen(false);
      setEditTarget(null);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Impossible de mettre à jour le site');
    }
  };

  const askDelete = (site: Site) => {
    setDeleteTarget(site);
    setIsConfirmOpen(true);
  };

  const askEdit = (site: Site) => {
    setEditTarget(site);
    setFormData({
      nom: site.nom,
      secteur_id: site.secteur_id,
      description: site.description || '',
      latitude: String(site.latitude),
      longitude: String(site.longitude)
    });
    setIsDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`Site "${deleteTarget.nom}" supprimé`);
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
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Sites</h1>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">Gérez les sites physiques rattachés aux secteurs.</p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0">
          {/* Bouton Carte */}
          <Button render={<Link href="/dashboard/sites/carte" />} nativeButton={false} variant="outline" className="w-full gap-2 sm:w-auto">
            <Map className="h-4 w-4" /> Voir la carte
          </Button>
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
                <Button className="col-span-2 w-full gap-2 sm:col-span-1 sm:w-auto" onClick={() => setIsDialogOpen(true)}>
                  <PlusCircle className="h-4 w-4" /> Nouveau Site
                </Button>
              <DialogContent className="max-h-[90dvh] w-[calc(100vw-2rem)] overflow-y-auto bg-white sm:max-w-xl">
                <DialogHeader>
                  <DialogTitle>Créer un nouveau site</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label>Secteur parent *</Label>
                    <Select
                      value={formData.secteur_id}
                      onValueChange={v => setFormData({...formData, secteur_id: v ?? ''})}
                      items={secteurs?.map(s => ({ value: s.id, label: s.nom })) ?? []}
                    >
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Sélectionnez un secteur">
                          {secteurs?.find(s => s.id === formData.secteur_id)?.nom}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        {secteurs?.map(s => (
                          <SelectItem key={s.id} value={s.id}>{s.nom}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Nom du site *</Label>
                    <Input required value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} placeholder="Ex: Bâtiment A" />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Latitude *</Label>
                      <Input required type="number" step="any" value={formData.latitude} onChange={e => setFormData({...formData, latitude: e.target.value})} placeholder="48.8566" />
                    </div>
                    <div className="space-y-2">
                      <Label>Longitude *</Label>
                      <Input required type="number" step="any" value={formData.longitude} onChange={e => setFormData({...formData, longitude: e.target.value})} placeholder="2.3522" />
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
              <TableHead>Nom du site</TableHead>
              <TableHead>Secteur</TableHead>
              <TableHead>Coordonnées</TableHead>
              {isAdmin && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoadingSites ? (
              <TableRow><TableCell colSpan={isAdmin ? 4 : 3} className="text-center py-8 text-slate-500">Chargement...</TableCell></TableRow>
            ) : !sites?.length ? (
              <TableRow><TableCell colSpan={isAdmin ? 4 : 3} className="text-center py-8 text-slate-500">Aucun site trouvé.</TableCell></TableRow>
            ) : (
              sites?.map((site) => {
                const secteurNom = secteurs?.find(s => s.id === site.secteur_id)?.nom || 'Inconnu';
                return (
                  <TableRow key={site.id}>
                    <TableCell className="font-medium">
                      <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> {site.nom}</span>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                        {secteurNom}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {site.latitude}, {site.longitude}
                    </TableCell>
                    {isAdmin && (
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" aria-label={`Supprimer ${site.nom}`} onClick={() => askDelete(site)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Modifier ${site.nom}`} onClick={() => askEdit(site)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-3 md:hidden">
        {isLoadingSites ? (
          <div className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Chargement des sites...</div>
        ) : !sites?.length ? (
          <div className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Aucun site trouvé.</div>
        ) : sites.map((site) => {
          const secteurNom = secteurs?.find(s => s.id === site.secteur_id)?.nom || 'Inconnu';
          return (
            <article key={site.id} className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                  <h2 className="break-words font-semibold text-slate-900">{site.nom}</h2>
                </div>
                {isAdmin && (
                  <div className="flex shrink-0 items-center gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Modifier ${site.nom}`} onClick={() => askEdit(site)}>
                      <Pencil className="size-4" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Supprimer ${site.nom}`} onClick={() => askDelete(site)}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                )}
              </div>
              <dl className="mt-4 space-y-3 border-t pt-3 text-sm">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Secteur</dt>
                  <dd className="mt-1 text-slate-700">{secteurNom}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Coordonnées</dt>
                  <dd className="mt-1 break-all text-slate-600">{site.latitude}, {site.longitude}</dd>
                </div>
              </dl>
            </article>
          );
        })}
      </div>

      {/* AlertDialog de confirmation de suppression */}
      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent className="bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer le site <strong className="text-slate-900">{deleteTarget?.nom}</strong> ?
              <br />
              <span className="text-destructive text-xs mt-2 block">
                ⚠ Cette action est définitive.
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
