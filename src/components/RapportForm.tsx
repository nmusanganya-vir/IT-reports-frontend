'use client';

import { useEffect, useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import {
  AlertCircle,
  CalendarDays,
  Check,
  ClipboardList,
  HardHat,
  ImagePlus,
  Loader2,
  MapPin,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useChantiers } from '@/hooks/useChantiers';
import { useGetProfiles } from '@/hooks/useProfiles';
import { useSecteurs } from '@/hooks/useSecteurs';
import { useSites } from '@/hooks/useSites';
import { useMateriels } from '@/hooks/useMateriels';
import { cn } from '@/lib/utils';

interface RapportFormProps {
  onSubmit: (formData: FormData) => Promise<void>;
  isSubmitting: boolean;
}

type RapportFormState = {
  type: 'individuel' | 'collectif';
  secteur_id: string;
  chantier_id: string;
  date_execution: string;
  description_travaux: string;
  resultat_obtenu: string;
  blocages: string;
  prochaine_action: string;
  observation: string;
  statut: 'en_cours' | 'termine' | 'bloque';
  site_ids: string[];
  participant_ids: string[];
};

type MaterielUsageDraft = {
  rowId: string;
  materiel_id: string;
  nom: string;
  quantite: string;
  unite: 'piece' | 'metre';
};

const MAX_IMAGES = 5;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function getLocalDate() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

function SectionHeading({
  number,
  icon: Icon,
  title,
  description,
}: {
  number: string;
  icon: typeof MapPin;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 pb-4">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">Étape {number}</span>
          <span className="h-px flex-1 bg-slate-100" />
        </div>
        <h2 className="mt-1 text-base font-semibold text-slate-900">{title}</h2>
        <p className="mt-0.5 text-sm text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function Field({
  label,
  id,
  required,
  hint,
  children,
}: {
  label: string;
  id?: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <Label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}{required && <span className="ml-1 text-rose-600" aria-hidden="true">*</span>}
      </Label>
      {children}
      {hint && <p className="text-xs leading-relaxed text-slate-500">{hint}</p>}
    </div>
  );
}

export function RapportForm({ onSubmit, isSubmitting }: RapportFormProps) {
  const { data: secteurs } = useSecteurs();
  const { data: allSites } = useSites();
  const { data: chantiers } = useChantiers();
  const { data: profiles } = useGetProfiles();
  const { data: materiels, isLoading: isLoadingMateriels, isError: isErrorMateriels } = useMateriels();

  const [form, setForm] = useState<RapportFormState>({
    type: 'individuel',
    secteur_id: '',
    chantier_id: '',
    date_execution: getLocalDate(),
    description_travaux: '',
    resultat_obtenu: '',
    blocages: '',
    prochaine_action: '',
    observation: '',
    statut: 'en_cours',
    site_ids: [],
    participant_ids: [],
  });
  const [images, setImages] = useState<File[]>([]);
  const [materielsUtilises, setMaterielsUtilises] = useState<MaterielUsageDraft[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [previews, setPreviews] = useState<string[]>([]);
  const uploadLock = useRef(false);
  const materialRowSequence = useRef(0);
  const previewUrlsRef = useRef<string[]>([]);

  const chantierSelectionne = chantiers?.find((chantier) => chantier.id === form.chantier_id);
  const secteurVerrouille = Boolean(chantierSelectionne?.secteur_id);
  const sitesDuSecteur = allSites?.filter((site) => site.secteur_id === form.secteur_id) ?? [];
  const techniciens = profiles?.filter((profile) => profile.role === 'technicien' || profile.role === 'admin') ?? [];
  const selectedSiteCount = form.site_ids.length;

  useEffect(() => () => {
    previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrlsRef.current = [];
  }, []);

  const updateForm = <K extends keyof RapportFormState>(key: K, value: RapportFormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const addMaterielUsage = () => {
    materialRowSequence.current += 1;
    setMaterielsUtilises((current) => [...current, {
      rowId: `materiel-${materialRowSequence.current}`,
      materiel_id: '',
      nom: '',
      quantite: '1',
      unite: 'piece',
    }]);
  };

  const updateMaterielUsage = (rowId: string, changes: Partial<MaterielUsageDraft>) => {
    setMaterielsUtilises((current) => current.map((item) =>
      item.rowId === rowId ? { ...item, ...changes } : item,
    ));
  };

  const handleChantierChange = (value: string | null) => {
    const chantierId = value === 'none' ? '' : value ?? '';
    const chantier = chantiers?.find((item) => item.id === chantierId);
    const secteurId = chantier?.secteur_id ?? '';
    const chantierSiteId = chantier?.site_id;

    setForm((current) => ({
      ...current,
      chantier_id: chantierId,
      secteur_id: secteurId,
      site_ids: chantierSiteId && secteurId ? [chantierSiteId] : [],
    }));
  };

  const toggleId = (key: 'site_ids' | 'participant_ids', id: string, checked: boolean) => {
    setForm((current) => ({
      ...current,
      [key]: checked
        ? current[key].includes(id) ? current[key] : [...current[key], id]
        : current[key].filter((currentId) => currentId !== id),
    }));
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const selectedFiles = Array.from(input.files ?? []);
    input.value = '';
    if (!selectedFiles.length) return;
    if (uploadLock.current) return;

    const availableSlots = MAX_IMAGES - images.length;
    if (selectedFiles.length > availableSlots) {
      toast.error(`Vous pouvez encore ajouter ${availableSlots} image${availableSlots > 1 ? 's' : ''} maximum.`);
      return;
    }
    const invalidFile = selectedFiles.find((file) => !ACCEPTED_IMAGE_TYPES.includes(file.type));
    if (invalidFile) {
      toast.error('Format non pris en charge. Utilisez une image JPG, PNG ou WEBP.');
      return;
    }

    uploadLock.current = true;
    setIsCompressing(true);
    try {
      const compressedFiles = await Promise.all(selectedFiles.map((file) =>
        imageCompression(file, { maxSizeMB: 1, maxWidthOrHeight: 1600, useWebWorker: true }),
      ));
      const filesToAdd = compressedFiles.slice(0, availableSlots);
      const previewsToAdd = filesToAdd.map((file) => URL.createObjectURL(file));
      previewUrlsRef.current = [...previewUrlsRef.current, ...previewsToAdd];
      setPreviews(previewUrlsRef.current);
      setImages((current) => [...current, ...filesToAdd].slice(0, MAX_IMAGES));
    } catch {
      toast.error('Une image n’a pas pu être traitée. Réessayez avec un autre fichier.');
    } finally {
      uploadLock.current = false;
      setIsCompressing(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.secteur_id) {
      toast.error('Sélectionnez un secteur avant de soumettre le rapport.');
      return;
    }
    if (form.type === 'collectif' && form.participant_ids.length === 0) {
      toast.error('Ajoutez au moins un technicien au rapport collectif.');
      return;
    }
    const invalidMaterial = materielsUtilises.find((item) => {
      const quantity = Number(item.quantite);
      return !item.materiel_id
        || (item.materiel_id === 'new' && !item.nom.trim())
        || !Number.isFinite(quantity)
        || quantity <= 0
        || (item.unite === 'piece' && !Number.isInteger(quantity));
    });
    if (invalidMaterial) {
      toast.error('Complétez chaque matériel et indiquez une quantité valide (les pièces doivent être entières).');
      return;
    }

    const formData = new FormData();
    const payload = {
      ...form,
      chantier_id: form.chantier_id || null,
      participant_ids: form.type === 'collectif' ? form.participant_ids : [],
      materiels_utilises: materielsUtilises.map(({ materiel_id, nom, quantite, unite }) => ({
        ...(materiel_id === 'new' ? { nom: nom.trim() } : { materiel_id }),
        quantite: Number(quantite),
        unite,
      })),
      image_count: images.length,
    };

    formData.append('data', JSON.stringify(payload));
    images.forEach((image) => formData.append('images', image));
    await onSubmit(formData);
  };

  const inputClass = 'h-11 rounded-xl border-slate-200 bg-white shadow-sm focus-visible:ring-primary/20';
  const selectTriggerClass = 'h-11 w-full rounded-xl border-slate-200 bg-white ';
  const textareaClass = 'min-h-36 resize-y rounded-xl border-slate-200 bg-white shadow-sm focus-visible:ring-primary/20';

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-1 sm:space-y-10">
      <div className="rounded-2xl border border-primary/10 bg-primary/[0.035] px-5 py-4 sm:px-6">
        <p className="text-sm leading-relaxed text-slate-600">
          Renseignez le contexte de l’intervention, le travail réalisé et les éléments utiles au suivi.
          <span className="ml-1 text-rose-600">* Champs obligatoires</span>
        </p>
      </div>

      <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:space-y-7 sm:p-8">
        <SectionHeading number="01" icon={MapPin} title="Contexte et localisation" description="Où et dans quel cadre l’intervention a-t-elle eu lieu ?" />

        <div className="grid gap-6 md:grid-cols-2">
          <Field label="Type de rapport" required>
            <RadioGroup
              value={form.type}
              onValueChange={(value) => {
                if (value !== 'individuel' && value !== 'collectif') return;
                setForm((current) => ({ ...current, type: value, participant_ids: value === 'individuel' ? [] : current.participant_ids }));
              }}
              className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2"
            >
              {[
                { value: 'individuel', title: 'Individuel', detail: 'Une seule personne' },
                { value: 'collectif', title: 'Collectif', detail: 'Plusieurs techniciens' },
              ].map((option) => (
                <Label
                  key={option.value}
                  htmlFor={`type-${option.value}`}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors',
                    form.type === option.value ? 'border-primary bg-primary/[0.04]' : 'border-slate-200 hover:border-slate-300',
                  )}
                >
                  <RadioGroupItem value={option.value} id={`type-${option.value}`} className="mt-0.5" />
                  <span><span className="block text-sm font-semibold text-slate-800">{option.title}</span><span className="mt-0.5 block text-xs font-normal text-slate-500">{option.detail}</span></span>
                </Label>
              ))}
            </RadioGroup>
          </Field>

          <Field id="rapport-chantier" label="Chantier" hint="Facultatif. Le secteur et le site associés seront renseignés automatiquement.">
            <Select
              value={form.chantier_id || 'none'}
              onValueChange={handleChantierChange}
              items={[
                { value: 'none', label: 'Hors chantier' },
                ...(chantiers?.map((chantier) => ({ value: chantier.id, label: chantier.titre })) ?? []),
              ]}
            >
              <SelectTrigger id="rapport-chantier" className={selectTriggerClass}><SelectValue placeholder="Choisir un chantier" /></SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="none">Hors chantier</SelectItem>
                {chantiers?.map((chantier) => <SelectItem key={chantier.id} value={chantier.id}>{chantier.titre}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>

          <Field
            id="rapport-secteur"
            label="Secteur"
            required
            hint={secteurVerrouille ? 'Renseigné à partir du chantier sélectionné.' : undefined}
          >
            <Select
              value={form.secteur_id || 'none'}
              onValueChange={(value) => setForm((current) => ({ ...current, secteur_id: value === 'none' ? '' : value ?? '', site_ids: [] }))}
              disabled={secteurVerrouille}
              items={[
                { value: 'none', label: 'Choisir un secteur' },
                ...(secteurs?.map((secteur) => ({ value: secteur.id, label: secteur.nom })) ?? []),
              ]}
            >
              <SelectTrigger id="rapport-secteur" className={cn(selectTriggerClass, secteurVerrouille && 'bg-slate-50 text-slate-500')}>
                <SelectValue placeholder="Sélectionner un secteur" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Choisir un secteur</SelectItem>
                {secteurs?.map((secteur) => <SelectItem key={secteur.id} value={secteur.id}>{secteur.nom}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>

          <Field label="Sites concernés" hint="Sans sélection, le rapport concerne le secteur dans son ensemble.">
            <div className="min-h-11 rounded-xl border border-slate-200 bg-slate-50/60 p-2.5">
              {!form.secteur_id ? (
                <p className="px-1 py-1 text-sm text-slate-500">Choisissez d’abord un secteur.</p>
              ) : sitesDuSecteur.length === 0 ? (
                <p className="px-1 py-1 text-sm text-slate-500">Aucun site enregistré pour ce secteur.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {sitesDuSecteur.map((site) => {
                    const checked = form.site_ids.includes(site.id);
                    return (
                      <label key={site.id} className={cn('flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors', checked ? 'border-primary/30 bg-primary/[0.05] text-slate-800' : 'border-transparent bg-white text-slate-600 hover:border-slate-200')}>
                        <Checkbox checked={checked} onCheckedChange={(value) => toggleId('site_ids', site.id, value === true)} />
                        {site.nom}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
            {selectedSiteCount > 0 && <p className="text-xs text-primary">{selectedSiteCount} site{selectedSiteCount > 1 ? 's' : ''} sélectionné{selectedSiteCount > 1 ? 's' : ''}</p>}
          </Field>
        </div>
      </section>

      <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:space-y-7 sm:p-8">
        <SectionHeading number="02" icon={ClipboardList} title="Intervention" description="Décrivez le travail effectué et son résultat." />

        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="rapport-date" label="Date d’exécution" required>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <Input id="rapport-date" required type="date" max={getLocalDate()} value={form.date_execution} onChange={(event) => updateForm('date_execution', event.target.value)} className={cn(inputClass, 'pl-10')} />
            </div>
          </Field>
          <Field id="rapport-statut" label="Statut de l’intervention" required>
            <Select
              value={form.statut}
              onValueChange={(value) => {
                if (value === 'en_cours' || value === 'termine' || value === 'bloque') updateForm('statut', value);
              }}
              items={[
                { value: 'en_cours', label: 'En cours' },
                { value: 'termine', label: 'Terminé' },
                { value: 'bloque', label: 'Bloqué' },
              ]}
            >
              <SelectTrigger id="rapport-statut" className={selectTriggerClass}><SelectValue /></SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="en_cours">En cours</SelectItem>
                <SelectItem value="termine">Terminé</SelectItem>
                <SelectItem value="bloque">Bloqué</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Field id="rapport-description" label="Description des travaux" required hint="Précisez les tâches et les équipements concernés.">
            <Textarea id="rapport-description" required value={form.description_travaux} onChange={(event) => updateForm('description_travaux', event.target.value)} placeholder="Décrivez les travaux réalisés…" className={textareaClass} />
          </Field>
          <Field id="rapport-resultat" label="Résultat obtenu" required hint="Indiquez ce qui a été résolu ou l’état actuel.">
            <Textarea id="rapport-resultat" required value={form.resultat_obtenu} onChange={(event) => updateForm('resultat_obtenu', event.target.value)} placeholder="Quel est le résultat de l’intervention ?" className={textareaClass} />
          </Field>
        </div>

        <details className="group rounded-xl border border-slate-200 bg-slate-50/60 p-4">
          <summary className="cursor-pointer list-none text-sm font-semibold text-slate-700 marker:hidden">
            <span className="flex items-center justify-between">Informations complémentaires <span className="text-xs font-normal text-slate-500 group-open:hidden">Facultatif</span><span className="hidden text-xs font-normal text-slate-500 group-open:inline">Réduire</span></span>
          </summary>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Field label="Blocages rencontrés"><Textarea value={form.blocages} onChange={(event) => updateForm('blocages', event.target.value)} placeholder="Difficultés ou dépendances…" className={cn(textareaClass, 'min-h-24')} /></Field>
            <div className="space-y-3 md:col-span-2">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <Label className="text-sm font-medium text-slate-700">Matériel utilisé</Label>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Choisissez dans le catalogue ou ajoutez un nouveau matériel. Les quantités sont cumulées par date de rapport.
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={addMaterielUsage} className="shrink-0 gap-2">
                  <Plus className="size-4" aria-hidden="true" /> Ajouter un matériel
                </Button>
              </div>

              {isLoadingMateriels && <p className="text-xs text-slate-500">Chargement du catalogue…</p>}
              {isErrorMateriels && <p className="text-xs text-amber-700">Le catalogue n’a pas pu être chargé. Vous pouvez tout de même saisir un nouveau matériel.</p>}
              {materielsUtilises.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-5 text-center text-sm text-slate-500">
                  Aucun matériel ajouté à ce rapport.
                </div>
              ) : (
                <div className="space-y-3">
                  {materielsUtilises.map((materiel, index) => {
                    const materialId = `rapport-materiel-${materiel.rowId}`;
                    const isNewMaterial = materiel.materiel_id === 'new';
                    return (
                      <div key={materiel.rowId} className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Matériel {index + 1}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Retirer le matériel ${index + 1}`}
                            onClick={() => setMaterielsUtilises((current) => current.filter((item) => item.rowId !== materiel.rowId))}
                            className="size-8 text-slate-500 hover:text-rose-600"
                          >
                            <X className="size-4" aria-hidden="true" />
                          </Button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                          <div className="space-y-2 lg:col-span-2">
                            <Label htmlFor={`${materialId}-select`} className="text-xs text-slate-600">Catalogue</Label>
                            <Select
                              value={materiel.materiel_id || 'none'}
                              onValueChange={(value) => updateMaterielUsage(materiel.rowId, {
                                materiel_id: value === 'none' ? '' : value ?? '',
                                nom: value === 'new' ? materiel.nom : '',
                              })}
                              items={[
                                { value: 'none', label: 'Choisir un matériel' },
                                { value: 'new', label: 'Ajouter un nouveau matériel…' },
                                ...(materiels?.map((item) => ({ value: item.id, label: item.nom })) ?? []),
                              ]}
                            >
                              <SelectTrigger id={`${materialId}-select`} className={selectTriggerClass}>
                                <SelectValue placeholder="Choisir un matériel" />
                              </SelectTrigger>
                              <SelectContent className="bg-white">
                                <SelectItem value="none">Choisir un matériel</SelectItem>
                                <SelectItem value="new">Ajouter un nouveau matériel…</SelectItem>
                                {materiels?.map((item) => <SelectItem key={item.id} value={item.id}>{item.nom}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </div>

                          {isNewMaterial && (
                            <div className="space-y-2">
                              <Label htmlFor={`${materialId}-name`} className="text-xs text-slate-600">Nom du nouveau matériel</Label>
                              <Input
                                id={`${materialId}-name`}
                                value={materiel.nom}
                                onChange={(event) => updateMaterielUsage(materiel.rowId, { nom: event.target.value })}
                                placeholder="Ex. câble réseau"
                                maxLength={120}
                                className={inputClass}
                              />
                            </div>
                          )}

                          <div className="space-y-2">
                            <Label htmlFor={`${materialId}-quantity`} className="text-xs text-slate-600">Quantité</Label>
                            <Input
                              id={`${materialId}-quantity`}
                              type="number"
                              inputMode="decimal"
                              min={materiel.unite === 'piece' ? 1 : 0.001}
                              step={materiel.unite === 'piece' ? 1 : 0.001}
                              value={materiel.quantite}
                              onChange={(event) => updateMaterielUsage(materiel.rowId, { quantite: event.target.value })}
                              className={inputClass}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`${materialId}-unit`} className="text-xs text-slate-600">Unité</Label>
                            <Select
                              value={materiel.unite}
                              onValueChange={(value) => {
                                if (value === 'piece' || value === 'metre') updateMaterielUsage(materiel.rowId, { unite: value });
                              }}
                              items={[
                                { value: 'piece', label: 'Pièce(s)' },
                                { value: 'metre', label: 'Mètre(s)' },
                              ]}
                            >
                              <SelectTrigger id={`${materialId}-unit`} className={selectTriggerClass}><SelectValue /></SelectTrigger>
                              <SelectContent className="bg-white">
                                <SelectItem value="piece">Pièce(s)</SelectItem>
                                <SelectItem value="metre">Mètre(s)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <Field label="Prochaine action"><Textarea value={form.prochaine_action} onChange={(event) => updateForm('prochaine_action', event.target.value)} placeholder="Action de suivi recommandée…" className={cn(textareaClass, 'min-h-24')} /></Field>
            <Field label="Observation / commentaire"><Textarea value={form.observation} onChange={(event) => updateForm('observation', event.target.value)} placeholder="Informations utiles au suivi…" className={cn(textareaClass, 'min-h-24')} /></Field>
          </div>
        </details>
      </section>

      <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:space-y-7 sm:p-8">
        <SectionHeading number="03" icon={HardHat} title="Équipe et pièces jointes" description="Ajoutez les participants et les photos utiles au rapport." />

        {form.type === 'collectif' && (
          <Field label="Techniciens participants" required hint="Sélectionnez au moins un technicien.">
            {techniciens.length === 0 ? (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                <AlertCircle className="mt-0.5 size-4 shrink-0" /> Aucun technicien disponible pour le moment.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {techniciens.map((profile) => {
                  const checked = form.participant_ids.includes(profile.id);
                  return (
                    <label key={profile.id} className={cn('flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors', checked ? 'border-primary/30 bg-primary/[0.04]' : 'border-slate-200 hover:bg-slate-50')}>
                      <Checkbox checked={checked} onCheckedChange={(value) => toggleId('participant_ids', profile.id, value === true)} />
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold uppercase text-slate-600">{profile.prenom?.[0]}{profile.nom?.[0]}</span>
                      <span className="min-w-0 truncate font-medium text-slate-700">{profile.prenom} {profile.nom}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </Field>
        )}

        <Field label="Photos de l’intervention" hint="JPG, PNG ou WEBP. Chaque image est compressée automatiquement (maximum 5).">
          <div className="flex flex-wrap gap-3">
            <label className={cn('flex min-h-28 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-4 text-center transition-colors hover:border-primary/50 hover:bg-primary/[0.025] sm:w-40', (isCompressing || images.length >= MAX_IMAGES) && 'pointer-events-none opacity-60')}>
              {isCompressing ? <Loader2 className="size-6 animate-spin text-primary" /> : <ImagePlus className="size-6 text-slate-400" />}
              <span className="text-sm font-medium text-slate-700">{isCompressing ? 'Préparation…' : 'Ajouter des photos'}</span>
              <span className="text-xs text-slate-500">{images.length}/{MAX_IMAGES} ajoutées</span>
              <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} disabled={isCompressing || images.length >= MAX_IMAGES} className="sr-only" />
            </label>

            {images.map((image, index) => (
              <div key={`${image.name}-${image.lastModified}-${index}`} className="group relative size-28 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
                <img src={previews[index]} alt={`Aperçu de ${image.name}`} className="size-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    const removedPreview = previewUrlsRef.current[index];
                    if (removedPreview) URL.revokeObjectURL(removedPreview);
                    previewUrlsRef.current = previewUrlsRef.current.filter((_, currentIndex) => currentIndex !== index);
                    setPreviews(previewUrlsRef.current);
                    setImages((current) => current.filter((_, currentIndex) => currentIndex !== index));
                  }}
                  aria-label={`Supprimer ${image.name}`}
                  className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-slate-950/75 text-white opacity-100 transition-opacity hover:bg-rose-600 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                >
                  <X className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </Field>

        {form.type === 'collectif' && form.participant_ids.length > 0 && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            <Users className="size-4" /> {form.participant_ids.length} participant{form.participant_ids.length > 1 ? 's' : ''} sélectionné{form.participant_ids.length > 1 ? 's' : ''}
          </div>
        )}
      </section>

      <div className="sticky bottom-0 z-10 border-t border-slate-200 bg-white/95 px-1 py-4 backdrop-blur sm:px-2">
        <div className="flex flex-col-reverse items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">Les champs marqués * sont obligatoires.</p>
          <Button type="submit" size="lg" disabled={isSubmitting || isCompressing || !form.secteur_id} className="h-11 gap-2 rounded-xl px-6 shadow-sm">
            {isSubmitting ? <><Loader2 className="size-4 animate-spin" /> Envoi du rapport…</> : <><Check className="size-4" /> Soumettre le rapport</>}
          </Button>
        </div>
      </div>
    </form>
  );
}
