'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Map,
  MapPin,
  Briefcase,
  FileText,
  Users,
  PlusCircle,
  Menu,
  X,
} from 'lucide-react';

const navigation = [
  { name: 'Tableau de bord', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'viewer', 'technicien'] },
  { name: 'Secteurs', href: '/dashboard/secteurs', icon: Map, roles: ['admin', 'viewer', 'technicien'] },
  { name: 'Sites', href: '/dashboard/sites', icon: MapPin, roles: ['admin', 'viewer', 'technicien'] },
  { name: 'Chantiers', href: '/dashboard/chantiers', icon: Briefcase, roles: ['admin', 'viewer', 'technicien'] },
  { name: 'Rapports', href: '/dashboard/rapports', icon: FileText, roles: ['admin', 'viewer', 'technicien'] },
  { name: 'Équipe', href: '/dashboard/profils', icon: Users, roles: ['admin'] }, // Admin uniquement
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) return null;

  // Filtrer les liens selon le rôle
  const filteredNav = navigation.filter((item) => item.roles.includes(user.role));

  return (
    <>
      <div className="mb-5 md:hidden">
        <button
          type="button"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-primary-navigation"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="flex min-h-11 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm"
        >
          <span className="flex items-center gap-2">
            {mobileMenuOpen ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
            Navigation
          </span>
          <span className="truncate pl-3 text-xs font-medium text-slate-500">
            {filteredNav.find((item) => pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard'))?.name ?? 'Tableau de bord'}
          </span>
        </button>
        {mobileMenuOpen && (
          <nav id="mobile-primary-navigation" aria-label="Navigation principale" className="mt-2 grid gap-1 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
            {filteredNav.map((item) => {
              const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard');
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn('flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors', isActive ? 'bg-primary/10 text-primary' : 'text-slate-600 hover:bg-slate-100')}
                >
                  <item.icon className="size-4" aria-hidden="true" />{item.name}
                </Link>
              );
            })}
            {(user.role === 'admin' || user.role === 'technicien') && (
              <Link href="/dashboard/rapports/nouveau" onClick={() => setMobileMenuOpen(false)} className="flex min-h-11 items-center gap-3 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground">
                <PlusCircle className="size-4" aria-hidden="true" /> Nouveau rapport
              </Link>
            )}
          </nav>
        )}
      </div>
      <aside className="fixed bottom-0 left-0 top-16 hidden w-64 overflow-y-auto border-r border-slate-200 bg-white md:block">
      <div className="space-y-6 p-4">
        {/* Bouton d'action rapide pour les techniciens et admins */}
        {(user.role === 'admin' || user.role === 'technicien') && (
          <Link
            href="/dashboard/rapports/nouveau"
            className="flex items-center justify-center w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground py-2.5 px-4 rounded-md font-medium transition-colors shadow-sm"
          >
            <PlusCircle className="h-5 w-5" />
            Nouveau Rapport
          </Link>
        )}

        {/* Navigation */}
        <nav className="space-y-1">
          {filteredNav.map((item) => {
            const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== '/dashboard');
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive ? "text-primary" : "text-slate-400")} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
      </aside>
    </>
  );
}
