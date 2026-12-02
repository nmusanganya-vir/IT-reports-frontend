import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Clock, AlertTriangle, Ban } from 'lucide-react';

const config: Record<string, { label: string; className: string; icon: any }> = {
  termine:   { label: 'Terminé',   className: 'bg-green-100 text-green-800 border-green-200',       icon: CheckCircle2 },
  en_cours:  { label: 'En cours',  className: 'bg-blue-100 text-blue-800 border-blue-200',          icon: Clock },
  en_retard: { label: 'En retard', className: 'bg-red-100 text-red-800 border-red-200',             icon: AlertTriangle },
  bloque:    { label: 'Bloqué',    className: 'bg-amber-100 text-amber-800 border-amber-200',       icon: Ban },
};

export function ChantierStatusBadge({ statut }: { statut: string }) {
  const c = config[statut] ?? config.en_cours;
  const Icon = c.icon;
  return (
    <Badge className={`flex w-fit items-center gap-1 ${c.className}`}>
      <Icon className="h-3 w-3" /> {c.label}
    </Badge>
  );
}