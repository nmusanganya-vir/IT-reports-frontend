'use client';

import { Suspense } from 'react';
import { Sidebar } from '@/components/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 md:flex-row">
      <Suspense fallback={null}>
        <Sidebar />
      </Suspense>
      <div className="min-w-0 w-full flex-1 px-3 pb-8 pt-3 sm:px-6 md:ml-64 md:px-8 md:py-8">
        <div className="mx-auto w-full min-w-0 max-w-6xl">
          {children}
        </div>
      </div>
    </div>
  );
}
