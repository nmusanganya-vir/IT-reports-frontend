'use client';

import { Suspense, use } from 'react';
import Link from 'next/link';
import { useRapport } from '@/hooks/useRapports';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, FileText, MapPin, Calendar, User, Image as ImageIcon } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

// Composant interne pour charger une image signée
function SignedImage({ rapportId, imageId }: { rapportId: string, imageId: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get(`/rapports/${rapportId}/images/${imageId}`)
      .then(res => setUrl(res.data.url))
      .catch(() => setError(true));
  }, [rapportId, imageId]);

  if (error) return <div className="h-32 w-full bg-slate-100 flex items-center justify-center text-xs text-slate-400">Erreur</div>;
  if (!url) return <div className="h-32 w-full bg-slate-100 animate-pulse rounded-md" />;
  
  return <img src={url} alt="Rapport" className="w-full h-32 object-cover rounded-md border" />;
}

export default function RapportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="p-8 text-center">Chargement du rapport...</div>}>
      <RapportDetailContent params={params} />
    </Suspense>
  );
}

function RapportDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const { data: r, isLoading, isError } = useRapport(resolvedParams.id);

  if (isLoading) return <div className="p-8 text-center">Chargement du rapport...</div>;
  if (isError || !r) return <div className="p-8 text-center text-destructive">Rapport introuvable ou accès refusé.</div>;
  const images = r.images ?? [];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/rapports">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rapport du {format(new Date(r.date_execution), 'dd MMMM yyyy', { locale: fr })}</h1>
          <p className="text-sm text-slate-500">Soumis le {format(new Date(r.date_soumission), 'dd/MM/yyyy à HH:mm', { locale: fr })}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Colonne Principale */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg flex items-center gap-2"><FileText className="h-5 w-5 text-primary"/> Travaux réalisés</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-1">Description</h4>
                <p className="text-sm text-slate-600 whitespace-pre-wrap">{r.description_travaux}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-1">Résultat obtenu</h4>
                <p className="text-sm text-slate-600 whitespace-pre-wrap">{r.resultat_obtenu}</p>
              </div>
              {r.blocages && (
                <div>
                  <h4 className="text-sm font-semibold text-red-600 mb-1">Blocages</h4>
                  <p className="text-sm text-slate-600 whitespace-pre-wrap">{r.blocages}</p>
                </div>
              )}
              {(r.materiels_utilises?.length ?? 0) > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-2">Matériel utilisé</h4>
                  <ul className="space-y-2">
                    {r.materiels_utilises?.map((usage) => (
                      <li key={usage.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm">
                        <span className="font-medium text-slate-700">{usage.materiel?.nom ?? 'Matériel inconnu'}</span>
                        <span className="tabular-nums text-slate-600">
                          {Number(usage.quantite).toLocaleString('fr-FR', { maximumFractionDigits: 3 })} {usage.unite === 'metre' ? 'm' : 'pièce(s)'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {r.pieces_utilisees && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-1">Matériel saisi dans l’ancien format</h4>
                  <p className="text-sm text-slate-600 whitespace-pre-wrap">{r.pieces_utilisees}</p>
                </div>
              )}
              {r.prochaine_action && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-1">Prochaine action</h4>
                  <p className="text-sm text-slate-600 whitespace-pre-wrap">{r.prochaine_action}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {images.length > 0 && (
            <Card>
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-lg flex items-center gap-2"><ImageIcon className="h-5 w-5 text-primary"/> Photos ({images.length})</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {images.map((img) => (
                    <SignedImage key={img.id} rapportId={r.id} imageId={img.id} />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Colonne Latérale (Métadonnées) */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg">Informations</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-sm">
              <div className="flex items-start gap-2">
                <User className="h-4 w-4 text-slate-400 mt-0.5" />
                <div>
                  <span className="text-slate-500 block text-xs">Auteur</span>
                  <span className="font-medium">{r.auteur?.prenom} {r.auteur?.nom}</span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-slate-400 mt-0.5" />
                <div>
                  <span className="text-slate-500 block text-xs">Secteur</span>
                  <span className="font-medium">{r.secteur?.nom}</span>
                  {(r.sites?.length ?? 0) > 0 && <span className="block text-xs text-slate-600 mt-1">Sites: {r.sites?.map((siteLink) => siteLink.site.nom).join(', ')}</span>}
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-slate-400 mt-0.5" />
                <div>
                  <span className="text-slate-500 block text-xs">Type</span>
                  <Badge variant="outline" className="capitalize mt-0.5">{r.type}</Badge>
                </div>
              </div>
              <div className="pt-2 border-t mt-2">
                <span className="text-slate-500 block text-xs mb-1">Statut de la tâche</span>
                <Badge className={r.statut === 'termine' ? 'bg-green-100 text-green-800' : r.statut === 'bloque' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}>
                  {r.statut === 'en_cours' ? 'En cours' : r.statut === 'termine' ? 'Terminé' : 'Bloqué'}
                </Badge>
              </div>
            </CardContent>
          </Card>
          
          {(r.participants?.length ?? 0) > 0 && (
            <Card>
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-base">Participants</CardTitle>
              </CardHeader>
              <CardContent className="pt-3 flex flex-wrap gap-2">
                {r.participants?.map((participant) => (
                  <Badge key={participant.profile.id} variant="secondary">{participant.profile.prenom} {participant.profile.nom}</Badge>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
