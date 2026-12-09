import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe,
  MessageSquarePlus,
  PhoneCall,
  ShieldCheck,
  Smartphone,
  X,
} from 'lucide-react';
import type { Department, PortalLanguage, Suggestion } from '../types/civic';
import { getDepartmentLabel } from '../lib/i18n';
import { KarnatakaSeal } from './KarnatakaSeal';

export interface KarnatakaOfficialApp {
  appId: number;
  slug: string;
  name: string;
  nameKn: string;
  category: 'Citizen Services' | 'Transport' | 'Utilities' | 'Urban & Land';
  agency: string;
  mappedDepartment: Department;
  packageId: string;
  officialUrl: string;
  platforms: Array<'Android' | 'iOS' | 'Web'>;
  helpline: string;
  version: string;
  summary: string;
  features: string[];
}

export const KARNATAKA_OFFICIAL_APPS: KarnatakaOfficialApp[] = [
  {
    appId: 200,
    slug: 'app/200/en',
    name: 'Janaspandana (iPGRS)',
    nameKn: 'ಜನಸ್ಪಂದನ (ಸಾರ್ವಜನಿಕ ಕುಂದುಕೊರತೆ)',
    category: 'Citizen Services',
    agency: 'Directorate of e-Governance (EDCS / DPAR)',
    mappedDepartment: 'Civic Services',
    packageId: 'in.gov.karnataka.ipgrs',
    officialUrl: 'ipgrs.karnataka.gov.in',
    platforms: ['Android', 'iOS', 'Web'],
    helpline: '1902',
    version: 'v3.4 · Verified GoK App',
    summary:
      'Integrated Public Grievance Redressal & Citizen Suggestion System connecting 40+ administrative and 250+ line departments across Karnataka.',
    features: [
      'Register public suggestions or grievances with instant KA docket codes',
      'Track 15-day Sakala SLA milestones across district and state officers',
      'Integrated with Helpline 1902, Seva Sindhu, and CPGRAMS desks',
    ],
  },
  {
    appId: 104,
    slug: 'app/104/en',
    name: 'Seva Sindhu Citizen Portal',
    nameKn: 'ಸೇವಾ ಸಿಂಧು ನಾಗರಿಕ ಸೇವೆಗಳು',
    category: 'Citizen Services',
    agency: 'Centre for e-Governance (CeG)',
    mappedDepartment: 'Civic Services',
    packageId: 'in.gov.karnataka.sevasindhu',
    officialUrl: 'sevasindhu.karnataka.gov.in',
    platforms: ['Web', 'Android'],
    helpline: '080-22230200',
    version: 'v4.1 · Verified GoK App',
    summary:
      'Single-window Karnataka state delivery portal for Gruha Jyothi, Shakti, Grama One, Bengaluru One, and citizen certificates.',
    features: [
      'Access 800+ government-to-citizen services from Grama One & Karnataka One',
      'Track digital certificate status and guarantee scheme disbursements',
      'Submit service accessibility suggestions directly to CeG desks',
    ],
  },
  {
    appId: 118,
    slug: 'app/118/en',
    name: 'Sakala Citizen Services',
    nameKn: 'ಸಕಾಲ ಸೇವೆಗಳ ಖಾತರಿ',
    category: 'Citizen Services',
    agency: 'Sakala Mission · DPAR',
    mappedDepartment: 'Civic Services',
    packageId: 'in.gov.karnataka.sakala',
    officialUrl: 'sakala.kar.nic.in',
    platforms: ['Android', 'Web'],
    helpline: '080-44554455',
    version: 'v2.9 · Verified GoK App',
    summary:
      'Time-bound statutory citizen service guarantee framework tracking officer accountability and disposal SLAs.',
    features: [
      'Monitor guaranteed disposal timelines with 7-digit/15-digit GSC numbers',
      'Escalate delayed applications to Competent Officers automatically',
      'Propose faster service counters at taluk and municipal offices',
    ],
  },
  {
    appId: 165,
    slug: 'app/165/en',
    name: 'Namma BMTC & DULT Mobility',
    nameKn: 'ನಮ್ಮ ಬಿಎಂಟಿಸಿ ಮತ್ತು ಸಾರಿಗೆ',
    category: 'Transport',
    agency: 'BMTC / KSRTC / Directorate of Urban Land Transport',
    mappedDepartment: 'Transportation & Streets',
    packageId: 'com.bmtc.nammabmtc',
    officialUrl: 'mybmtc.karnataka.gov.in',
    platforms: ['Android', 'iOS', 'Web'],
    helpline: '080-22483777',
    version: 'v5.0 · Verified GoK App',
    summary:
      'Live bus tracking, Namma Metro feeder planning, and KSRTC commuter information across Karnataka districts.',
    features: [
      'Real-time ETA tracking for city & suburban routes',
      'SOS safety button and last-mile metro feeder schedules',
      'Suggest new bus shelters, feeder stops, and pedestrian crossings',
    ],
  },
  {
    appId: 211,
    slug: 'app/211/en',
    name: 'BESCOM Mithra & BWSSB Water',
    nameKn: 'ಬೆಸ್ಕಾಂ ಮಿತ್ರ ಮತ್ತು ನೀರು ಪೂರೈಕೆ',
    category: 'Utilities',
    agency: 'BESCOM / BWSSB / Urban Local Bodies',
    mappedDepartment: 'Sanitation & Utilities',
    packageId: 'com.bescom.bescommithra',
    officialUrl: 'bescom.karnataka.gov.in',
    platforms: ['Android', 'iOS', 'Web'],
    helpline: '1912',
    version: 'v3.8 · Verified GoK App',
    summary:
      'Power outage reporting, solar rooftop net-metering, drinking water supply schedules, and municipal sanitation utility services.',
    features: [
      'Report transformer faults, streetlamp outages, and water leaks',
      'View scheduled maintenance alerts by ward and feeder line',
      'Submit stormwater drain and solid-waste improvement ideas',
    ],
  },
  {
    appId: 142,
    slug: 'app/142/en',
    name: 'Bhoomi & Kaveri Land Records',
    nameKn: 'ಭೂಮಿ ಮತ್ತು ಕಾವೇರಿ ಭೂದಾಖಲೆ',
    category: 'Urban & Land',
    agency: 'Revenue Department / Stamps & Registration',
    mappedDepartment: 'Housing & Zoning',
    packageId: 'in.gov.karnataka.bhoomi',
    officialUrl: 'landrecords.karnataka.gov.in',
    platforms: ['Web', 'Android'],
    helpline: '080-22214658',
    version: 'v4.0 · Verified GoK App',
    summary:
      'Digitized RTC / Pahani, mutation extracts, urban property card records, and RERA / BDA housing transparency.',
    features: [
      'Verify RTC, mutation status, and registered property records online',
      'Prevent unauthorized land encroachment via Dishaank GIS layers',
      'Submit urban zoning, RERA, and heritage buffer proposals',
    ],
  },
];

type AppCategoryFilter = 'All' | KarnatakaOfficialApp['category'];

interface KarnatakaAppsDirectoryProps {
  lang: PortalLanguage;
  suggestions: Suggestion[];
  onSuggestForApp: (app: KarnatakaOfficialApp) => void;
  onFilterDocketByDepartment: (dept: Department) => void;
}

export function KarnatakaAppsDirectory({
  lang,
  suggestions,
  onSuggestForApp,
  onFilterDocketByDepartment,
}: KarnatakaAppsDirectoryProps) {
  const [categoryFilter, setCategoryFilter] =
    useState<AppCategoryFilter>('All');
  const [selectedAppId, setSelectedAppId] = useState<number>(200);
  const [channelModalApp, setChannelModalApp] =
    useState<KarnatakaOfficialApp | null>(null);

  const visibleApps = useMemo(() => {
    if (categoryFilter === 'All') return KARNATAKA_OFFICIAL_APPS;
    return KARNATAKA_OFFICIAL_APPS.filter((a) => a.category === categoryFilter);
  }, [categoryFilter]);

  const activeApp = useMemo(
    () =>
      KARNATAKA_OFFICIAL_APPS.find((a) => a.appId === selectedAppId) ||
      KARNATAKA_OFFICIAL_APPS[0],
    [selectedAppId]
  );

  const countByDept = useMemo(() => {
    const map = new Map<Department, number>();
    suggestions.forEach((s) => {
      map.set(s.department, (map.get(s.department) || 0) + 1);
    });
    return map;
  }, [suggestions]);

  return (
    <section
      id="app-directory-section"
      className="py-12 border-b border-[#DFDBD2] bg-white"
    >
      <div className="max-w-6xl mx-auto px-6 space-y-8">
        {/* Section Header matching apps.karnataka.gov.in directory */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#57534E] tracking-wide mb-2">
              {lang === 'kn'
                ? 'ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಆ್ಯಪ್ ಸ್ಟೋರ್ · apps.karnataka.gov.in'
                : 'Karnataka Government App Store · apps.karnataka.gov.in Directory'}
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#1C1917] tracking-tight text-balance">
              {lang === 'kn'
                ? 'ಅಧಿಕೃತ ಕರ್ನಾಟಕ ಸರ್ಕಾರಿ ಆ್ಯಪ್‌ಗಳು ಮತ್ತು ಸಾರ್ವಜನಿಕ ಸಲಹೆಗಳು'
                : 'Official Karnataka Apps & Linked Public Suggestion Channels'}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter official Karnataka apps by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F8F6F1] border border-[#DFDBD2] rounded-lg self-start"
          >
            {(
              [
                'All',
                'Citizen Services',
                'Transport',
                'Utilities',
                'Urban & Land',
              ] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={categoryFilter === cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#1B3B6F] text-white'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Asymmetric Split: App #200 / Selected App Inspector (Left 7) + App Directory List (Right 5) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Selected Official App Profile Card (apps.karnataka.gov.in/app/200/en style) */}
          <div className="lg:col-span-7 bg-[#F8F6F1] border border-[#DFDBD2] rounded-lg p-6 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DFDBD2] pb-5">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-lg bg-white border border-[#DFDBD2] flex items-center justify-center shrink-0">
                  <KarnatakaSeal className="w-10 h-10" />
                </div>
                <div>
                  <div className="text-xs text-[#57534E] mb-1">
                    <span className="font-mono tabular-nums font-semibold text-[#1B3B6F]">
                      App #{activeApp.appId}
                    </span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>{activeApp.category}</span>
                    <span aria-hidden="true" className="mx-1.5">
                      ·
                    </span>
                    <span>{activeApp.version}</span>
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                    {lang === 'kn' ? activeApp.nameKn : activeApp.name}
                  </h3>
                  <p className="text-xs text-[#57534E] mt-1">
                    {activeApp.agency}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setChannelModalApp(activeApp)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium bg-white border border-[#DFDBD2] text-[#1C1917] rounded-md hover:border-[#1B3B6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#14532D]" />
                <span>Verify Official Channels</span>
              </button>
            </div>

            <p className="text-sm text-[#292524] leading-relaxed">
              {activeApp.summary}
            </p>

            {/* Key Capabilities */}
            <div>
              <h4 className="text-xs font-semibold text-[#1C1917] mb-2.5">
                Official Service Capabilities
              </h4>
              <ul className="space-y-2">
                {activeApp.features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-sm text-[#57534E]"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Technical & Helpline Metadata Grid */}
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#DFDBD2] text-xs">
              <div>
                <dt className="text-[#57534E] mb-0.5">Official Portal</dt>
                <dd className="font-mono text-[#1C1917] truncate">
                  {activeApp.officialUrl}
                </dd>
              </div>
              <div>
                <dt className="text-[#57534E] mb-0.5">Toll-Free / Helpline</dt>
                <dd className="font-mono tabular-nums font-semibold text-[#1B3B6F] inline-flex items-center gap-1">
                  <PhoneCall className="w-3 h-3" aria-hidden="true" />
                  <span>{activeApp.helpline}</span>
                </dd>
              </div>
              <div>
                <dt className="text-[#57534E] mb-0.5">Available Platforms</dt>
                <dd className="font-medium text-[#1C1917]">
                  {activeApp.platforms.join(' · ')}
                </dd>
              </div>
            </dl>

            {/* Primary Bridge Actions to Public Suggestions Box */}
            <div className="pt-4 border-t border-[#DFDBD2] flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSuggestForApp(activeApp)}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                <span>
                  {lang === 'kn'
                    ? 'ಈ ಸೇವೆಗೆ ಸಾರ್ವಜನಿಕ ಸಲಹೆ ನೀಡಿ'
                    : `Add Public Suggestion for ${activeApp.name.split(' ')[0]}`}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onFilterDocketByDepartment(activeApp.mappedDepartment)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-sm font-medium bg-white border border-[#DFDBD2] text-[#1C1917] rounded-md hover:border-[#1B3B6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  View Docket (
                  {countByDept.get(activeApp.mappedDepartment) || 0})
                </span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Column: Official Karnataka App Catalog Selector */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="text-xs font-medium text-[#57534E] mb-1">
              Select a Karnataka Government App to inspect or submit a public
              suggestion:
            </div>
            {visibleApps.map((app) => {
              const selected = app.appId === activeApp.appId;
              const suggestionCount = countByDept.get(app.mappedDepartment) || 0;
              return (
                <button
                  key={app.appId}
                  type="button"
                  onClick={() => setSelectedAppId(app.appId)}
                  className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#EFECE4] border-[#1B3B6F]'
                      : 'bg-white border-[#DFDBD2] hover:border-[#1B3B6F]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs text-[#57534E] mb-1">
                        <span className="font-mono tabular-nums font-medium text-[#1B3B6F]">
                          #{app.appId}
                        </span>
                        <span aria-hidden="true" className="mx-1.5">
                          ·
                        </span>
                        <span>{app.category}</span>
                      </div>
                      <div className="font-serif text-base font-semibold text-[#1C1917] truncate">
                        {lang === 'kn' ? app.nameKn : app.name}
                      </div>
                      <div className="text-xs text-[#57534E] truncate mt-0.5">
                        {getDepartmentLabel(app.mappedDepartment, lang)}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-xs tabular-nums font-medium text-[#1C1917]">
                        {suggestionCount}
                      </div>
                      <div className="text-[11px] text-[#57534E]">
                        suggestions
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Verified Official Channel & Package Modal (Safe alternative to window.open) */}
      {channelModalApp && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="channel-verify-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setChannelModalApp(null);
          }}
        >
          <div className="bg-white border border-[#DFDBD2] rounded-lg w-full max-w-lg p-6 shadow-lg space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#DFDBD2] pb-4">
              <div>
                <p className="text-xs font-medium text-[#1B3B6F] mb-1">
                  apps.karnataka.gov.in · Verified Registry
                </p>
                <h3
                  id="channel-verify-title"
                  className="font-serif text-xl font-semibold text-[#1C1917]"
                >
                  {channelModalApp.name} (#{channelModalApp.appId})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setChannelModalApp(null)}
                aria-label="Close channel details"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[#292524]">
              <p className="text-xs text-[#57534E] leading-relaxed">
                To protect citizens from counterfeit or third-party lookalike
                apps, verify the official Government of Karnataka identifiers
                below before installing or accessing web portals:
              </p>

              <dl className="divide-y divide-[#DFDBD2] border border-[#DFDBD2] rounded-md text-xs">
                <div className="p-3 flex items-center justify-between gap-4">
                  <dt className="text-[#57534E] inline-flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Publisher</span>
                  </dt>
                  <dd className="font-medium text-[#1C1917] text-right">
                    {channelModalApp.agency}
                  </dd>
                </div>
                <div className="p-3 flex items-center justify-between gap-4">
                  <dt className="text-[#57534E] inline-flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Package ID</span>
                  </dt>
                  <dd className="font-mono text-[#1C1917] text-right">
                    {channelModalApp.packageId}
                  </dd>
                </div>
                <div className="p-3 flex items-center justify-between gap-4">
                  <dt className="text-[#57534E] inline-flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" />
                    <span>Official Web URL</span>
                  </dt>
                  <dd className="font-mono text-[#1B3B6F] text-right">
                    https://{channelModalApp.officialUrl}
                  </dd>
                </div>
                <div className="p-3 flex items-center justify-between gap-4">
                  <dt className="text-[#57534E] inline-flex items-center gap-1.5">
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Portal Feedback Email</span>
                  </dt>
                  <dd className="font-mono text-[#1C1917] text-right">
                    pm.webportal@karnataka.gov.in
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const target = channelModalApp;
                  setChannelModalApp(null);
                  onSuggestForApp(target);
                }}
                className="px-4 py-2 min-h-[40px] text-xs font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] cursor-pointer"
              >
                File Suggestion for App #{channelModalApp.appId}
              </button>
              <button
                type="button"
                onClick={() => setChannelModalApp(null)}
                className="px-4 py-2 min-h-[40px] text-xs font-medium bg-[#F8F6F1] border border-[#DFDBD2] text-[#1C1917] rounded-md hover:border-[#1B3B6F] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
