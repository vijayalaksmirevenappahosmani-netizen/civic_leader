import {
  CheckCircle2,
  Clock,
  Compass,
  Hammer,
  Search,
  XCircle,
} from 'lucide-react';
import type { PortalLanguage, SuggestionStatus } from '../types/civic';
import { getStatusLabel } from '../lib/i18n';

interface StatusMarkProps {
  status: SuggestionStatus;
  lang?: PortalLanguage;
}

export function StatusMark({ status, lang = 'en' }: StatusMarkProps) {
  const label = getStatusLabel(status, lang);

  switch (status) {
    case 'Submitted':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] whitespace-nowrap shrink-0">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Under Review':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B3B6F] whitespace-nowrap shrink-0">
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Planned':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B6F] whitespace-nowrap shrink-0">
          <Compass className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'In Progress':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A3412] whitespace-nowrap shrink-0">
          <Hammer className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Completed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14532D] whitespace-nowrap shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
    case 'Declined':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7F1D1D] whitespace-nowrap shrink-0">
          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{label}</span>
        </span>
      );
  }
}
