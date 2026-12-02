'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, FilePlus2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { RapportForm } from '@/components/RapportForm';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useCreateRapport } from '@/hooks/useRapports';

export default function NouveauRapportPage() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const createMutation = useCreateRapport();
  const canCreate = user?.role === 'admin' || user?.role === 'technicien';

  const handleSubmit = async (formData: FormData) => {
    try {
      await createMutation.mutateAsync(formData);
      toast.success('Rapport soumis avec succès');
      router.push('/dashboard/rapports');
    } catch (error) {
      const apiMessage = (error as { response?: { data?: { error?: string } } }).response?.data?.error;
      toast.error(apiMessage || 'Impossible de soumettre le rapport');
    }
  };

  if (isAuthLoading) {
    return <div className="flex min-h-64 items-center justify-center text-slate-500"><Loader2 className="mr-2 size-5 animate-spin" /> Chargement…</div>;
  }

  if (!canCreate) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-10">
        <h1 className="text-xl font-semibold text-slate-900">Accès réservé</h1>
        <p className="mt-2 text-sm text-slate-600">Votre compte ne permet pas de créer un rapport.</p>
        <Link href="/dashboard/rapports"><Button className="mt-6">Retour aux rapports</Button></Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl min-w-0 space-y-6 pb-8 sm:space-y-8">
      <div className="space-y-4">
        <Link href="/dashboard/rapports" className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          <ArrowLeft className="size-4" aria-hidden="true" /> Tous les rapports
        </Link>
        <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:items-center sm:p-7">
          <div className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:flex">
            <FilePlus2 className="size-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Rapport d’intervention</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Nouveau rapport</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">Prenez le temps de documenter l’intervention. Votre rapport sera accessible à l’équipe dès son envoi.</p>
          </div>
        </div>
      </div>

      <RapportForm onSubmit={handleSubmit} isSubmitting={createMutation.isPending} />
    </div>
  );
}
