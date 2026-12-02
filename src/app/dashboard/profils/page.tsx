'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useGetProfiles, useCreateProfile, useDeleteProfile, useUpdateProfile} from '@/hooks/useProfiles';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Trash2, Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { UserProfile } from '@/types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const roleColors: Record<string, string> = {
  admin: 'bg-primary/10 text-primary border-primary/20',
  technicien: 'bg-blue-100 text-blue-800 border-blue-200',
  viewer: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function ProfilsPage() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  
  const { data: profiles, isLoading, refetch, isFetching } = useGetProfiles();
  const createMutation = useCreateProfile();
  const deleteMutation = useDeleteProfile();
  const updateMutation = useUpdateProfile();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UserProfile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [form, setForm] = useState({
    email: '', password: '', nom: '', prenom: '', fonction: '', role: 'viewer'
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => formData.append(key, value));
      await createMutation.mutateAsync(formData);
      toast.success('Profil créé avec succès');
      setIsCreateOpen(false);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de la création');
    } finally {
      setIsCreating(false);
    }
  };

  const handleRoleChange = async (id: string, role: string) => {
    try {
      await api.patch(`/profiles/${id}/role`, { role });
      toast.success('Rôle mis à jour');
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de la mise à jour du rôle');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`Profil "${deleteTarget.nom}" supprimé`);
      setDeleteTarget(null);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de la suppression');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Gestion de l'équipe</h1>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">Gérez les accès et les rôles des membres.</p>
        </div>

        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0">
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching} className="w-full gap-2 sm:w-auto">
            <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} /> Actualiser
          </Button>

          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger
              render={<Button className="col-span-2 w-full gap-2 sm:col-span-1 sm:w-auto"><PlusCircle className="h-4 w-4" /> Nouveau Membre</Button>}
            />
            <DialogContent className="max-h-[90dvh] w-[calc(100vw-2rem)] overflow-y-auto bg-white sm:max-w-xl">
              <DialogHeader><DialogTitle>Ajouter un membre</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4 mt-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Prénom *</Label> 
                    <Input required value={form.prenom} onChange={e => setForm({...form, prenom: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Nom *</Label>
                    <Input required value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Mot de passe initial *</Label>
                  <Input type="password" required minLength={8} value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Fonction *</Label>
                    <Input required value={form.fonction} onChange={e => setForm({...form, fonction: e.target.value})} placeholder="Ex: Technicien réseau" />
                  </div>
                  <div className="space-y-2">
                    <Label>Rôle *</Label>
                    <Select
                      value={form.role}
                      onValueChange={v => setForm({...form, role: v ?? 'viewer'})}
                      items={[
                        { value: 'viewer', label: 'Viewer (Lecture seule)' },
                        { value: 'technicien', label: 'Technicien' },
                        { value: 'admin', label: 'Admin' },
                      ]}
                    >
                      <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectItem value="viewer">Viewer (Lecture seule)</SelectItem>
                        <SelectItem value="technicien">Technicien</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={isCreating}>
                  {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Créer le compte
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="hidden overflow-hidden rounded-lg border bg-white shadow-sm md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Membre</TableHead>
              <TableHead>Fonction</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead>Inscrit le</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8">Chargement...</TableCell></TableRow>
            ) : !profiles?.length ? (
              <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">Aucun membre.</TableCell></TableRow>
            ) : (
              profiles?.map(p => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="font-medium text-slate-900">{p.prenom} {p.nom} {p.id === currentUser?.id && <span className="text-xs text-primary ml-1">(Vous)</span>}</div>
                    <div className="text-xs text-slate-500">{p.email}</div>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{p.fonction}</TableCell>
                  <TableCell>
                    {p.id === currentUser?.id ? (
                      <Badge variant="outline" className={roleColors[p.role]}>{p.role}</Badge>
                    ) : (
                      <Select
                        value={p.role}
                        onValueChange={(v) => handleRoleChange(p.id, v ?? '')}
                        items={[
                          { value: 'viewer', label: 'Viewer' },
                          { value: 'technicien', label: 'Technicien' },
                          { value: 'admin', label: 'Admin' },
                        ]}
                      >
                        <SelectTrigger className={cn("h-8 w-[130px] border-0 text-xs font-medium focus:ring-0", roleColors[p.role])}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="viewer">Viewer</SelectItem>
                          <SelectItem value="technicien">Technicien</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {format(new Date(p.created_at), 'dd MMM yyyy', { locale: fr })}
                  </TableCell>
                  <TableCell className="text-right">
                    {p.role !== 'admin' && (
                      <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(p)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-3 md:hidden">
        {isLoading ? (
          <div className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Chargement des membres...</div>
        ) : !profiles?.length ? (
          <div className="rounded-xl border bg-white p-6 text-center text-sm text-slate-500">Aucun membre.</div>
        ) : profiles.map((profile) => (
          <article key={profile.id} className="rounded-xl border bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="break-words font-semibold text-slate-900">
                  {profile.prenom} {profile.nom} {profile.id === currentUser?.id && <span className="text-xs font-normal text-primary">(Vous)</span>}
                </h2>
                <p className="mt-1 break-all text-sm text-slate-500">{profile.email}</p>
              </div>
              {profile.role !== 'admin' && (
                <Button variant="ghost" size="icon" aria-label={`Supprimer le profil de ${profile.prenom} ${profile.nom}`} onClick={() => setDeleteTarget(profile)}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              )}
            </div>
            <dl className="mt-4 grid grid-cols-1 gap-3 border-t pt-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Fonction</dt>
                <dd className="mt-1 break-words text-slate-700">{profile.fonction || 'Non renseignée'}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Inscrit le</dt>
                <dd className="mt-1 text-slate-700">{format(new Date(profile.created_at), 'dd MMM yyyy', { locale: fr })}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">Rôle</dt>
                {profile.id === currentUser?.id ? (
                  <Badge variant="outline" className={roleColors[profile.role]}>{profile.role}</Badge>
                ) : (
                  <Select
                    value={profile.role}
                    onValueChange={(value) => handleRoleChange(profile.id, value ?? '')}
                    items={[
                      { value: 'viewer', label: 'Viewer' },
                      { value: 'technicien', label: 'Technicien' },
                      { value: 'admin', label: 'Admin' },
                    ]}
                  >
                    <SelectTrigger className={cn('w-full max-w-[220px] text-xs font-medium', roleColors[profile.role])}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectItem value="viewer">Viewer</SelectItem>
                      <SelectItem value="technicien">Technicien</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
            </dl>
          </article>
        ))}
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce membre ?</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir supprimer <strong className="text-slate-900">{deleteTarget?.prenom} {deleteTarget?.nom}</strong> ?
              <br />
              <span className="text-destructive text-xs mt-2 block">⚠ Cette action supprimera son compte et ses accès.</span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); handleDelete(); }} disabled={isDeleting} className="bg-destructive text-white">
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
