'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSites } from '@/hooks/useSites';
import { useSecteurs } from '@/hooks/useSecteurs';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';

// Chargement dynamique côté client uniquement (Leaflet ne supporte pas le SSR)
const MapView = dynamic(() => import('@/components/MapView'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  ),
});

export default function CartePage() {
  const { data: sites, isLoading: loadingSites } = useSites();
  const { data: secteurs, isLoading: loadingSecteurs } = useSecteurs();

  const isLoading = loadingSites || loadingSecteurs;

  return (
      <div className="min-w-0 space-y-4">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
        <Button render={<Link href="/dashboard/sites" aria-label="Retour aux sites" />} variant="outline" size="icon" className="shrink-0">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Carte des sites</h1>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">
            Visualisation géographique des secteurs et des sites de l'équipe.
          </p>
        </div>
      </div>

      <div className="h-[calc(100dvh-17rem)] min-h-[22rem] overflow-hidden rounded-lg border bg-white shadow-sm sm:h-[calc(100dvh-13rem)] sm:min-h-[30rem]">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <MapView sites={sites ?? []} secteurs={secteurs ?? []} />
        )}
      </div>
    </div>
  );
}
