import { Badge } from '@/components/ui/badge';

const config: Record<string, string> = {
  basse:    'bg-slate-100 text-slate-700 border-slate-200',
  moyenne:  'bg-sky-100 text-sky-800 border-sky-200',
  haute:    'bg-orange-100 text-orange-800 border-orange-200',
  critique: 'bg-purple-100 text-purple-800 border-purple-200',
};

export function PrioriteBadge({ priorite }: { priorite: string }) {
  return (
    <Badge className={`${config[priorite]} capitalize`}>
      {priorite}
    </Badge>
  );
}