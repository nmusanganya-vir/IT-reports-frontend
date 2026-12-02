'use client';

import { Suspense, use, useMemo } from 'react';
import Link from 'next/link';
import { useChantiers } from '@/hooks/useChantiers';
import { useRapports } from '@/hooks/useRapports';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, CalendarDays, FileText, MapPin, UserRound } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const statutColor: Record<string, string> = {
  termine: 'bg-green-100 text-green-800',
  en_cours: 'bg-blue-100 text-blue-800',
  bloque: 'bg-red-100 text-red-800',
};

function getStatusLabel(status: string) {
  if (status === 'en_cours') return 'En cours';
  if (status === 'termine') return 'Terminé';
  return 'Bloqué';
}

export default function ChantierReportsPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-slate-500">Chargement du chantier...</div>}>
      <ChantierReportsContent params={params} />
    </Suspense>
  );
}

function ChantierReportsContent({ params }: { params: Promise<{ id: string }> }) {
  const { id: chantierId } = use(params);
  const { data: chantiers, isLoading: isLoadingChantiers, isError: hasChantiersError } = useChantiers();
  const { data: rapports, isLoading: isLoadingRapports, isError: hasRapportsError } = useRapports();

  const chantier = chantiers?.find((item) => item.id === chantierId);
  const rapportsDuChantier = useMemo(
    () => (rapports ?? [])
      .filter((rapport) => rapport.chantier_id === chantierId || rapport.chantier?.id === chantierId)
      .sort((a, b) => new Date(b.date_execution).getTime() - new Date(a.date_execution).getTime()),
    [rapports, chantierId]
  );

  if (isLoadingChantiers || isLoadingRapports) {
    return <div className="py-12 text-center text-sm text-slate-500">Chargement des rapports du chantier...</div>;
  }

  if (hasChantiersError || hasRapportsError) {
    return (
      <div className="space-y-4">
        <Button render={<Link href="/dashboard/chantiers" />} nativeButton={false} variant="outline" className="gap-2">
          <ArrowLeft className="size-4" /> Retour aux chantiers
        </Button>
        <div role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
          Impossible de charger les rapports de ce chantier. Réessayez depuis la liste des chantiers.
        </div>
      </div>
    );
  }

  if (!chantier) {
    return (
      <div className="space-y-4">
        <Button render={<Link href="/dashboard/chantiers" />} nativeButton={false} variant="outline" className="gap-2">
          <ArrowLeft className="size-4" /> Retour aux chantiers
        </Button>
        <div className="rounded-lg border bg-white p-6 text-center text-sm text-slate-500">Chantier introuvable.</div>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <Button render={<Link href="/dashboard/chantiers" aria-label="Retour aux chantiers" />} nativeButton={false} variant="outline" size="icon" className="shrink-0">
          <ArrowLeft className="size-4" />
        </Button>
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">Rapports du chantier</p>
          <h1 className="mt-1 break-words text-2xl font-bold text-slate-900 sm:text-3xl">{chantier.titre}</h1>
          {chantier.description && <p className="mt-2 max-w-3xl whitespace-pre-wrap text-sm text-slate-500">{chantier.description}</p>}
          <p className="mt-2 text-sm text-slate-500">
            {rapportsDuChantier.length} rapport{rapportsDuChantier.length > 1 ? 's' : ''} associé{rapportsDuChantier.length > 1 ? 's' : ''}
          </p>
        </div>
      </header>

      {rapportsDuChantier.length === 0 ? (
        <div className="rounded-xl border bg-white px-5 py-10 text-center shadow-sm">
          <FileText className="mx-auto size-8 text-slate-300" />
          <h2 className="mt-3 font-semibold text-slate-800">Aucun rapport pour ce chantier</h2>
          <p className="mt-1 text-sm text-slate-500">Les rapports liés à ce chantier apparaîtront ici.</p>
        </div>
      ) : (
        <div className="grid min-w-0 gap-3 sm:gap-4 lg:grid-cols-2">
          {rapportsDuChantier.map((rapport) => (
            <Link
              key={rapport.id}
              href={`/dashboard/rapports/${rapport.id}`}
              aria-label={`Ouvrir le rapport du ${format(new Date(rapport.date_execution), 'dd MMMM yyyy', { locale: fr })}`}
              className="group block min-w-0 rounded-xl border bg-white p-4 shadow-sm transition-colors hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FileText className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-semibold text-slate-900 group-hover:text-primary">
                      Rapport du {format(new Date(rapport.date_execution), 'dd MMMM yyyy', { locale: fr })}
                    </h2>
                    {rapport.date_soumission && (
                      <p className="mt-1 text-xs text-slate-500">Soumis le {format(new Date(rapport.date_soumission), 'dd/MM/yyyy à HH:mm', { locale: fr })}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className={statutColor[rapport.statut]}>{getStatusLabel(rapport.statut)}</Badge>
                  {rapport.deleted_at && <Badge variant="outline">Archivé</Badge>}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 border-t pt-4 text-sm sm:grid-cols-2">
                <div className="flex min-w-0 items-start gap-2 text-slate-600">
                  <UserRound className="mt-0.5 size-4 shrink-0 text-slate-400" />
                  <span className="break-words">{rapport.auteur ? `${rapport.auteur.prenom} ${rapport.auteur.nom}` : 'Auteur inconnu'}</span>
                </div>
                <div className="flex min-w-0 items-start gap-2 text-slate-600">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
                  <span className="break-words">{rapport.secteur?.nom ?? 'Secteur non renseigné'}</span>
                </div>
                <div className="flex min-w-0 items-start gap-2 text-slate-600 sm:col-span-2">
                  <CalendarDays className="mt-0.5 size-4 shrink-0 text-slate-400" />
                  <span className="capitalize">Rapport {rapport.type}</span>
                </div>
              </div>

              {rapport.description_travaux && (
                <p className="mt-3 line-clamp-2 break-words text-sm text-slate-500">{rapport.description_travaux}</p>
              )}
              <div className="mt-4 flex items-center justify-end gap-2 text-sm font-medium text-primary">
                Consulter le rapport <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
