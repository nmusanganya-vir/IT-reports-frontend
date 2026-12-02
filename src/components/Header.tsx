'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { LogOut, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Header() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="fixed left-0 right-0 top-0 z-50 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-3 shadow-sm sm:px-6">
      {/* Logo de l'entreprise */}
      <Link
        href="/dashboard"
        className="group inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {/* Logo */}
        <div className="flex size-10 shrink-0 items-center justify-center sm:size-14">
          <img
            src="https://virunga.org/wp-content/uploads/2021/06/logo_fr@2-1.png"
            alt="Logo Virunga"
            className="h-full w-full object-cover"
          />
        </div>

        {/* Textes */}
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-bold tracking-tight text-slate-900 transition-colors duration-300 group-hover:text-primary sm:text-xl">
            VIRUNGA ICT Team
          </span>

          <span className="mt-1 hidden text-sm font-medium text-slate-500 transition-colors duration-300 group-hover:text-primary sm:block">
            Reports Management System
          </span>
        </div>
      </Link>

      {/* Menu utilisateur */}
      {isAuthenticated && user && (
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          {/* Rendre le badge utilisateur cliquable */}
          <Link 
            href="/dashboard/profil" 
            className="flex min-w-0 max-w-[46vw] items-center gap-2 rounded-full bg-slate-100 px-2 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-200 sm:max-w-none sm:px-3"
          >
            <UserIcon className="h-4 w-4" />
            <span className="hidden truncate font-medium sm:block">
              {user.prenom} {user.nom}
            </span>
            <span className="hidden rounded-full bg-primary px-2 py-0.5 text-xs font-bold uppercase text-primary-foreground sm:inline">
              {user.role}
            </span>
          </Link>
          <Button variant="ghost" size="icon" onClick={logout} title="Se déconnecter">
            <LogOut className="h-5 w-5 text-slate-500 hover:text-destructive transition-colors" />
          </Button>
        </div>
      )}
    </header>
  );
}
