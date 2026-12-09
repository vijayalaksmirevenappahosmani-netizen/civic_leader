import { useState } from 'react';
import { ArrowRight, Building2, Trees } from 'lucide-react';
import {
  DEPARTMENTS,
  type Department,
  type PortalLanguage,
  type Suggestion,
} from '../types/civic';
import { DEPARTMENT_KARNATAKA_LABELS, getDepartmentLabel } from '../lib/i18n';

interface DepartmentOverviewProps {
  suggestions: Suggestion[];
  lang?: PortalLanguage;
  onSelectDepartment: (dept: Department) => void;
}

const DEPARTMENT_DESCRIPTIONS: Record<Department, string> = {
  'Transportation & Streets':
    'BMTC/KSRTC bus bays, metro feeder corridors, PWD road repairs, pedestrian crosswalks, and safe cycling lanes.',
  'Parks & Open Space':
    'Karnataka Lake Conservation, BBMP & city corporation parks, urban forestry, walkways, and public seating.',
  'Public Safety':
    'Solar LED street illumination, school zone calming, emergency access lanes, and neighborhood safety.',
  'Housing & Zoning':
    'BDA & Town Planning approvals, RERA citizen feedback, heritage conservation, and urban zoning norms.',
  'Sanitation & Utilities':
    'BWSSB water supply, BESCOM reliability, stormwater drain desilting, and solid waste composting.',
  'Civic Services':
    'Seva Sindhu, Karnataka One / Bengaluru One counters, Sakala 15-day SLA services, and Kannada digital access.',
};

export function DepartmentOverview({
  suggestions,
  lang = 'en',
  onSelectDepartment,
}: DepartmentOverviewProps) {
  const [parksImgError, setParksImgError] = useState(false);
  const [mobilityImgError, setMobilityImgError] = useState(false);

  const countByDept = DEPARTMENTS.reduce(
    (acc, dept) => {
      acc[dept] = suggestions.filter((s) => s.department === dept).length;
      return acc;
    },
    {} as Record<Department, number>
  );

  return (
    <section
      id="departments-section"
      className="py-16 border-t border-[#DFDBD2]"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#57534E] tracking-wide mb-2">
            Karnataka Nodal Departments & Sakala Workflow
          </p>
          <h2 className="font-serif text-3xl font-semibold text-[#1C1917] tracking-tight text-balance">
            Every citizen proposal is routed directly to the responsible
            Karnataka department.
          </h2>
        </div>

        {/* Two editorial photo feature spotlights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <article className="bg-white border border-[#DFDBD2] rounded-lg overflow-hidden">
            <div className="aspect-[4/3] bg-[#EFECE4] relative overflow-hidden">
              {!mobilityImgError ? (
                <img
                  src="/src/assets/images/civic_mobility_street_1796374296336.jpg"
                  alt="Urban boulevard with protected cycle corridor and raised pedestrian crossing"
                  referrerPolicy="no-referrer"
                  onError={() => setMobilityImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-[#57534E]">
                  <Building2 className="w-8 h-8 mb-2" />
                  <span className="text-sm font-medium">
                    PWD & Urban Mobility
                  </span>
                </div>
              )}
            </div>
            <div className="p-6">
              <div className="text-xs text-[#57534E] mb-2">
                <span>Fig. 2</span>
                <span aria-hidden="true" className="mx-2">
                  ·
                </span>
                <span>DULT, PWD & City Corporations</span>
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1C1917] mb-2">
                01. From district observation to urban works docket
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Proposals on metro feeder access, stormwater drains, and road
                lighting are reviewed under the 15-day Sakala timeline and
                prioritized by citizen endorsement volume.
              </p>
            </div>
          </article>

          <article className="bg-white border border-[#DFDBD2] rounded-lg overflow-hidden">
            <div className="aspect-[4/3] bg-[#EFECE4] relative overflow-hidden">
              {!parksImgError ? (
                <img
                  src="/src/assets/images/civic_parks_initiative_1796374295286.jpg"
                  alt="Shaded public lakefront promenade with native flora and timber benches"
                  referrerPolicy="no-referrer"
                  onError={() => setParksImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-[#57534E]">
                  <Trees className="w-8 h-8 mb-2" />
                  <span className="text-sm font-medium">
                    Lake Conservation & Horticulture
                  </span>
                </div>
              )}
            </div>
            <div className="p-6">
              <div className="text-xs text-[#57534E] mb-2">
                <span>Fig. 3</span>
                <span aria-hidden="true" className="mx-2">
                  ·
                </span>
                <span>Karnataka Forest & Lake Authorities</span>
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1C1917] mb-2">
                02. Signed nodal officer accountability & SLA tracking
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Nodal officers publish signed field assessments directly on each
                Janaspandana docket entry, recording clear milestones through
                completion.
              </p>
            </div>
          </article>
        </div>

        {/* Department Directory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => onSelectDepartment(dept)}
              className="group text-left bg-white border border-[#DFDBD2] rounded-lg p-5 hover:border-[#1B3B6F] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
            >
              <div className="text-[11px] font-mono text-[#9A3412] mb-1">
                {DEPARTMENT_KARNATAKA_LABELS[dept].agency}
              </div>
              <div className="flex items-baseline justify-between gap-4 mb-2">
                <h3 className="font-serif text-lg font-semibold text-[#1C1917] group-hover:text-[#1B3B6F] transition-colors">
                  {getDepartmentLabel(dept, lang)}
                </h3>
                <span className="font-mono text-xs tabular-nums text-[#57534E] shrink-0">
                  {countByDept[dept]} {countByDept[dept] === 1 ? 'item' : 'items'}
                </span>
              </div>
              <p className="text-sm text-[#57534E] leading-relaxed mb-3">
                {DEPARTMENT_DESCRIPTIONS[dept]}
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B3B6F]">
                Filter docket
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
