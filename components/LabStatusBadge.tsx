import type { LabAvailability } from '@/lib/labs';

const LABELS: Record<LabAvailability['status'], string> = {
  available: 'Available',
  'coming-soon': 'Coming Soon',
  unavailable: 'Temporarily Unavailable',
};

const STYLES: Record<LabAvailability['status'], string> = {
  available: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  'coming-soon': 'bg-amber-50 text-amber-800 ring-amber-200',
  unavailable: 'bg-slate-100 text-slate-700 ring-slate-200',
};

export function LabStatusBadge({ availability }: { availability: LabAvailability }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${STYLES[availability.status]}`}>
      {LABELS[availability.status]}
    </span>
  );
}
