'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  // On instancie le client une seule fois par session
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // Les données sont considérées fraîches pendant 1 min
            refetchOnWindowFocus: false, // Évite de recharger à chaque clic sur l'onglet
            retry: 1, // Réessayer une fois en cas d'échec
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}