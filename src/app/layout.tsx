import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { AuthProvider } from '@/contexts/AuthContext';
import { Header } from '@/components/Header';
import { Toaster } from '@/components/ui/sonner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'IT Reports',
  description: 'Gestion des interventions IT',
  icons: {
    icon: '/vir.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className={`${inter.className} bg-slate-50 min-h-screen`}>
        <Providers>
          <AuthProvider>
            {/* Le Header fixe */}
            <Header />
            
            {/* pt-16 = 4rem (64px), la hauteur du Header, pour que le contenu commence en dessous */}
            <main className="pt-16 min-h-screen">
              {children}
            </main>
          </AuthProvider>
        </Providers>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
