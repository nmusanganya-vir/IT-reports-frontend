'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { useGetProfiles } from '@/hooks/useProfiles';
import { useSecteurs } from '@/hooks/useSecteurs';
import { useSites } from '@/hooks/useSites';
import { Chantier } from '@/types';

interface ChantierFormProps {
  initial?: Chantier | null;
  onSubmit: (payload: any) => Promise<void>;
  isSubmitting: boolean;
}

export function ChantierForm({ initial, onSubmit, isSubmitting }: ChantierFormProps) {
  const { data: profiles } = useGetProfiles();
  const { data: secteurs } = useSecteurs();
  const { data: allSites } = useSites();

  const [form, setForm] = useState({
    titre: initial?.titre ?? '',
    description: initial?.description ?? '',
    priorite: initial?.priorite ?? 'moyenne',
    statut: initial?.statut ?? 'en_cours',
    responsable_id: initial?.responsable_id ?? '',
    date_debut: initial?.date_debut ?? '',
    date_fin: initial?.date_fin ?? '',
    secteur_id: initial?.secteur_id ?? '',
    site_id: initial?.site_id ?? '',
  });

  useEffect(() => {
    setForm(prev => ({ ...prev, site_id: '' }));
  }, [form.secteur_id]);

  const techniciens = profiles?.filter(p => p.role === 'technicien' || p.role === 'admin') ?? [];
  const sitesDuSecteur = form.secteur_id
    ? allSites?.filter(s => s.secteur_id === form.secteur_id) ?? []
    : allSites ?? [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit({
      titre: form.titre,
      description: form.description || undefined,
      priorite: form.priorite,
      statut: form.statut,
      responsable_id: form.responsable_id,
      date_debut: form.date_debut,
      date_fin: form.date_fin || null,
      secteur_id: form.secteur_id || null,
      site_id: form.site_id || null,
      membre_ids: [], // On envoie un tableau vide car cette notion a été retirée
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-2">
      <div className="space-y-2">
        <Label>Titre du chantier *</Label>
        <Input required value={form.titre} onChange={e => setForm({ ...form, titre: e.target.value })} placeholder="Ex: Déploiement Wi-Fi étage 3" />
      </div>

      <div className="space-y-2">
        <Label>Description</Label>
        <Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Détails..." />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Priorité *</Label>
          <Select
            value={form.priorite}
            onValueChange={v => setForm({ ...form, priorite: v as any })}
            items={[
              { value: 'basse', label: 'Basse' },
              { value: 'moyenne', label: 'Moyenne' },
              { value: 'haute', label: 'Haute' },
              { value: 'critique', label: 'Critique' },
            ]}
          >
            <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="basse">Basse</SelectItem>
              <SelectItem value="moyenne">Moyenne</SelectItem>
              <SelectItem value="haute">Haute</SelectItem>
              <SelectItem value="critique">Critique</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Statut *</Label>
          <Select
            value={form.statut}
            onValueChange={v => setForm({ ...form, statut: v as any })}
            items={[
              { value: 'en_cours', label: 'En cours' },
              { value: 'termine', label: 'Terminé' },
              { value: 'en_retard', label: 'En retard' },
              { value: 'bloque', label: 'Bloqué' },
            ]}
          >
            <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="en_cours">En cours</SelectItem>
              <SelectItem value="termine">Terminé</SelectItem>
              <SelectItem value="en_retard">En retard</SelectItem>
              <SelectItem value="bloque">Bloqué</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Responsable * <span className="text-xs text-slate-400">(technicien ou admin)</span></Label>
        <Select
          value={form.responsable_id}
          onValueChange={v => setForm({ ...form, responsable_id: v ?? '' })}
          items={techniciens.map(p => ({ value: p.id, label: `${p.prenom} ${p.nom} (${p.role})` }))}
        >
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Sélectionnez un responsable">
              {techniciens.find(p => p.id === form.responsable_id)
                ? `${techniciens.find(p => p.id === form.responsable_id)!.prenom} ${techniciens.find(p => p.id === form.responsable_id)!.nom}`
                : undefined}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="bg-white">
            {techniciens.map(p => (
              <SelectItem key={p.id} value={p.id}>{p.prenom} {p.nom} ({p.role})</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Date de début *</Label>
          <Input required type="date" value={form.date_debut} onChange={e => setForm({ ...form, date_debut: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>Date de fin</Label>
          <Input type="date" value={form.date_fin} onChange={e => setForm({ ...form, date_fin: e.target.value })} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Secteur <span className="text-xs text-slate-400">(optionnel)</span></Label>
          <Select
            value={form.secteur_id || "none"}
            onValueChange={v => setForm({ ...form, secteur_id: v === "none" ? "" : (v ?? '') })}
            items={[
              { value: 'none', label: 'Général (aucun secteur)' },
              ...(secteurs?.map(s => ({ value: s.id, label: s.nom })) ?? []),
            ]}
          >
            <SelectTrigger className="bg-white">
              <SelectValue placeholder="Général (aucun secteur)">
                {form.secteur_id ? secteurs?.find(s => s.id === form.secteur_id)?.nom : 'Général'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="none">Général (aucun secteur)</SelectItem>
              {secteurs?.map(s => <SelectItem key={s.id} value={s.id}>{s.nom}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Site <span className="text-xs text-slate-400">(optionnel)</span></Label>
          <Select
            value={form.site_id || "none"}
            onValueChange={v => setForm({ ...form, site_id: v === "none" ? "" : (v ?? '') })}
            disabled={!form.secteur_id}
            items={[
              { value: 'none', label: 'Général au secteur' },
              ...sitesDuSecteur.map(s => ({ value: s.id, label: s.nom })),
            ]}
          >
            <SelectTrigger className="bg-white">
              <SelectValue placeholder={form.secteur_id ? 'Général au secteur' : 'Choisissez un secteur d\'abord'}>
                {form.site_id ? sitesDuSecteur.find(s => s.id === form.site_id)?.nom : undefined}
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="bg-white">
              <SelectItem value="none">Général au secteur</SelectItem>
              {sitesDuSecteur.map(s => <SelectItem key={s.id} value={s.id}>{s.nom}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting || !form.responsable_id}>
        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Enregistrer
      </Button>
    </form>
  );
}
