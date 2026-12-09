import { NEIGHBORHOODS, type PortalLanguage, type Suggestion } from '../types/civic';
import { UI_COPY } from '../lib/i18n';

interface DistrictBreakdownPanelProps {
  suggestions: Suggestion[];
  selectedDistrict: string;
  lang: PortalLanguage;
  onSelectDistrict: (district: string) => void;
}

export function DistrictBreakdownPanel({
  suggestions,
  selectedDistrict,
  lang,
  onSelectDistrict,
}: DistrictBreakdownPanelProps) {
  const counts = NEIGHBORHOODS.map((district) => ({
    district,
    count: suggestions.filter((s) => s.neighborhood === district).length,
  }));

  const maxCount = Math.max(1, ...counts.map((c) => c.count));

  return (
    <div className="bg-white border border-[#DFDBD2] rounded-lg p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 className="font-serif text-base font-semibold text-[#1C1917]">
          {UI_COPY[lang].districtBreakdownTitle}
        </h3>
        {selectedDistrict !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectDistrict('All')}
            className="text-xs font-medium text-[#1B3B6F] hover:underline underline-offset-4 cursor-pointer"
          >
            Show All Districts
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {counts.map(({ district, count }) => {
          const active = selectedDistrict === district;
          const pct = count > 0 ? Math.max(12, Math.round((count / maxCount) * 100)) : 0;
          return (
            <button
              key={district}
              type="button"
              onClick={() =>
                onSelectDistrict(active ? 'All' : district)
              }
              className={`text-left p-3 rounded-md border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#EFECE4] border-[#1B3B6F]'
                  : 'bg-[#F8F6F1] border-[#DFDBD2] hover:border-[#1B3B6F]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <span className="text-xs font-medium text-[#1C1917] truncate">
                  {district}
                </span>
                <span className="font-mono text-xs tabular-nums font-semibold text-[#1B3B6F] shrink-0">
                  {count}
                </span>
              </div>
              <div className="h-1 w-full bg-[#DFDBD2] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1B3B6F] transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
