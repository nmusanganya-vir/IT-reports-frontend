import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-lg space-y-6 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          IT Reports
        </h1>
        <p className="mx-auto max-w-md text-sm text-slate-500 sm:text-base">
          L'application de gestion des rapports journaliers de l'équipe IT.
        </p>
        <div className="flex justify-center">
          <Button render={<Link href="/login" />} className="min-h-10 px-5">
            Se connecter
          </Button>
        </div>
      </div>
    </main>
  );
}
