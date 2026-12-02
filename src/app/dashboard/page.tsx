'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText, Briefcase, AlertTriangle, Users, CheckCircle2, Clock, Ban } from 'lucide-react';

// Type de la réponse de l'API /stats
interface DashboardStats {
  rapports_30_jours: number;
  chantiers_en_cours: number;
  chantiers_en_retard: number;
  membres_actifs: number;
  repartition_rapports: {
    termine: number;
    en_cours: number;
    bloque: number;
  };
}

export default function DashboardPage() {
  const { user } = useAuth();

  // Récupération des données via TanStack Query
  const { data: stats, isLoading, isError } = useQuery<DashboardStats>({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await api.get('/stats');
      return response.data;
    },
  });

  if (isError) {
    return (
      <div className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive sm:p-4 sm:text-base">
        Une erreur est survenue lors du chargement des statistiques.
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      {/* En-tête */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Tableau de bord</h1>
        <p className="mt-1 text-sm text-slate-500 sm:text-base">Bienvenue, {user?.prenom}. Voici l'état de l'activité.</p>
      </div>

      {/* Cartes de statistiques principales */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2 p-4 pb-2 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs font-medium leading-snug text-slate-600 sm:text-sm">Rapports (30j)</CardTitle>
            <FileText className="size-4 shrink-0 text-primary sm:size-5" />
          </CardHeader>
          <CardContent className="p-4 pt-1 sm:p-6 sm:pt-2">
            {isLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold text-slate-900 sm:text-3xl">{stats?.rapports_30_jours}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2 p-4 pb-2 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs font-medium leading-snug text-slate-600 sm:text-sm">Chantiers en cours</CardTitle>
            <Briefcase className="size-4 shrink-0 text-blue-500 sm:size-5" />
          </CardHeader>
          <CardContent className="p-4 pt-1 sm:p-6 sm:pt-2">
            {isLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold text-slate-900 sm:text-3xl">{stats?.chantiers_en_cours}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2 p-4 pb-2 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs font-medium leading-snug text-slate-600 sm:text-sm">Chantiers en retard</CardTitle>
            <AlertTriangle className="size-4 shrink-0 text-destructive sm:size-5" />
          </CardHeader>
          <CardContent className="p-4 pt-1 sm:p-6 sm:pt-2">
            {isLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold text-destructive sm:text-3xl">{stats?.chantiers_en_retard}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2 p-4 pb-2 sm:p-6 sm:pb-2">
            <CardTitle className="text-xs font-medium leading-snug text-slate-600 sm:text-sm">Membres actifs</CardTitle>
            <Users className="size-4 shrink-0 text-slate-500 sm:size-5" />
          </CardHeader>
          <CardContent className="p-4 pt-1 sm:p-6 sm:pt-2">
            {isLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold text-slate-900 sm:text-3xl">{stats?.membres_actifs}</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Section : Répartition des rapports */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="col-span-1 md:col-span-2">
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-base sm:text-lg">Répartition des rapports</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
            {isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <div className="space-y-4">
                {/* Terminés */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-green-100 rounded-full">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="font-medium text-slate-700">Terminés</span>
                  </div>
                  <span className="font-bold text-slate-900">{stats?.repartition_rapports.termine}</span>
                </div>
                
                {/* En cours */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-blue-100 rounded-full">
                      <Clock className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className="font-medium text-slate-700">En cours</span>
                  </div>
                  <span className="font-bold text-slate-900">{stats?.repartition_rapports.en_cours}</span>
                </div>

                {/* Bloqués */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-red-100 rounded-full">
                      <Ban className="h-4 w-4 text-red-600" />
                    </div>
                    <span className="font-medium text-slate-700">Bloqués</span>
                  </div>
                  <span className="font-bold text-slate-900">{stats?.repartition_rapports.bloque}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
