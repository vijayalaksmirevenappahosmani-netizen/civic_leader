import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Hammer,
  Search,
  XCircle,
} from 'lucide-react';
import type { PortalLanguage, Suggestion, SuggestionStatus } from '../types/civic';
import { getDepartmentLabel } from '../lib/i18n';
import { StatusMark } from './StatusMark';

interface TrackIssueSectionProps {
  suggestions: Suggestion[];
  mySuggestions: Suggestion[];
  lang?: PortalLanguage;
  onInspectSuggestion: (suggestionId: string) => void;
}

const TIMELINE_STAGES: Array<{
  status: SuggestionStatus;
  label: string;
  summary: string;
}> = [
  {
    status: 'Submitted',
    label: '01. Submitted',
    summary: 'Logged with permanent reference code and routed to City Clerk.',
  },
  {
    status: 'Under Review',
    label: '02. Under Review',
    summary: 'Assigned department conducts feasibility and site evaluation.',
  },
  {
    status: 'Planned',
    label: '03. Planned',
    summary: 'Approved for upcoming municipal work schedule or budget cycle.',
  },
  {
    status: 'In Progress',
    label: '04. In Progress',
    summary: 'Active field work, procurement, or policy rollout underway.',
  },
  {
    status: 'Completed',
    label: '05. Completed',
    summary: 'Delivered to the community and verified by municipal staff.',
  },
];

function getStageIndex(status: SuggestionStatus): number {
  if (status === 'Declined') return -1;
  return TIMELINE_STAGES.findIndex((s) => s.status === status);
}

function formatDateTime(ts?: { toDate?: () => Date }): string {
  if (!ts?.toDate) return 'Pending timestamp';
  return ts.toDate().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function TrackIssueSection({
  suggestions,
  mySuggestions,
  lang = 'en',
  onInspectSuggestion,
}: TrackIssueSectionProps) {
  const [codeInput, setCodeInput] = useState('');
  const [searchedCode, setSearchedCode] = useState<string | null>(null);

  const quickExamples = useMemo(() => {
    const source = mySuggestions.length > 0 ? mySuggestions : suggestions;
    return source.slice(0, 4);
  }, [mySuggestions, suggestions]);

  const trackedItem = useMemo(() => {
    const target = (searchedCode || '').trim().toUpperCase();
    if (!target) {
      return mySuggestions[0] || suggestions[0] || null;
    }
    return (
      suggestions.find((s) => s.referenceCode.toUpperCase() === target) ||
      mySuggestions.find((s) => s.referenceCode.toUpperCase() === target) ||
      null
    );
  }, [searchedCode, suggestions, mySuggestions]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSearchedCode(codeInput.trim().toUpperCase());
  }

  const activeStageIndex = trackedItem ? getStageIndex(trackedItem.status) : -1;

  return (
    <section
      id="track-section"
      className="py-14 border-t border-[#DFDBD2] bg-white"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Lookup Input & Quick Selection */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-xs font-medium text-[#57534E] tracking-wide mb-2">
                Janaspandana Sakala Tracker
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#1C1917] tracking-tight text-balance mb-3">
                Track any Karnataka docket issue by reference code.
              </h2>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Enter your permanent docket number (for example{' '}
                <span className="font-mono text-[#1C1917]">KA-2026-1042</span>)
                to check 15-day Sakala review progress, assigned nodal
                department, and official updates.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2.5">
              <div className="relative flex-1">
                <Search
                  className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  aria-label="Docket reference code"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Enter code (e.g. KA-2026-1042)"
                  className="w-full min-h-[44px] pl-9 pr-3 py-2 text-sm font-mono bg-[#F8F6F1] border border-[#DFDBD2] rounded-md text-[#1C1917] placeholder:font-sans placeholder:text-[#78716C] focus:outline-none focus:border-[#1B3B6F]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 min-h-[44px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Track Issue
              </button>
            </form>

            {quickExamples.length > 0 && (
              <div className="pt-2">
                <div className="text-xs font-medium text-[#57534E] mb-2">
                  {mySuggestions.length > 0
                    ? 'Your recent submissions:'
                    : 'Recent docket entries:'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {quickExamples.map((item) => {
                    const isSelected = trackedItem?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setCodeInput(item.referenceCode);
                          setSearchedCode(item.referenceCode);
                        }}
                        className={`px-3 py-1.5 min-h-[36px] text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#1B3B6F] border-[#1B3B6F] text-white'
                            : 'bg-[#F8F6F1] border-[#DFDBD2] text-[#1C1917] hover:border-[#1B3B6F]'
                        }`}
                      >
                        {item.referenceCode}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right: Live Milestone Timeline Card */}
          <div className="lg:col-span-7 bg-[#F8F6F1] border border-[#DFDBD2] rounded-lg p-6 sm:p-8">
            {!trackedItem ? (
              <div className="py-8 text-center">
                <p className="font-serif text-xl font-semibold text-[#1C1917] mb-2">
                  {searchedCode
                    ? `No matching record for ${searchedCode}`
                    : 'No proposals in the docket yet'}
                </p>
                <p className="text-sm text-[#57534E] max-w-md mx-auto">
                  {searchedCode
                    ? 'Verify the reference code format (CC-YYYY-XXXX). Private submissions are only visible when signed in as the author or municipal staff.'
                    : 'Once a proposal is submitted, its full stage-by-stage progress will appear here.'}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DFDBD2] pb-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-1.5">
                      <span className="font-mono tabular-nums font-semibold text-[#1C1917]">
                        {trackedItem.referenceCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{getDepartmentLabel(trackedItem.department, lang)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{trackedItem.neighborhood}</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#1C1917] leading-snug">
                      {trackedItem.title}
                    </h3>
                  </div>
                  <StatusMark status={trackedItem.status} lang={lang} />
                </div>

                {/* Stage-by-Stage Progress Tracker */}
                {trackedItem.status === 'Declined' ? (
                  <div className="p-4 bg-white border border-[#DFDBD2] rounded-md flex items-start gap-3">
                    <XCircle
                      className="w-5 h-5 text-[#7F1D1D] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-sm font-semibold text-[#7F1D1D]">
                        Closed / Not Adopted
                      </div>
                      <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                        {trackedItem.officialResponse ||
                          'Municipal staff reviewed this proposal and recorded it as declined for the current cycle.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <ol className="space-y-3">
                    {TIMELINE_STAGES.map((stage, idx) => {
                      const isDone = idx < activeStageIndex;
                      const isCurrent = idx === activeStageIndex;
                      return (
                        <li
                          key={stage.status}
                          className={`flex items-start gap-3 p-3 rounded-md border transition-colors ${
                            isCurrent
                              ? 'bg-white border-[#1B3B6F]'
                              : isDone
                                ? 'bg-white/70 border-[#DFDBD2]'
                                : 'bg-transparent border-transparent opacity-60'
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isDone ? (
                              <CheckCircle2
                                className="w-4 h-4 text-[#14532D]"
                                aria-hidden="true"
                              />
                            ) : isCurrent ? (
                              stage.status === 'In Progress' ? (
                                <Hammer
                                  className="w-4 h-4 text-[#9A3412]"
                                  aria-hidden="true"
                                />
                              ) : stage.status === 'Planned' ? (
                                <Compass
                                  className="w-4 h-4 text-[#1B3B6F]"
                                  aria-hidden="true"
                                />
                              ) : stage.status === 'Completed' ? (
                                <CheckCircle2
                                  className="w-4 h-4 text-[#14532D]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Clock
                                  className="w-4 h-4 text-[#1B3B6F]"
                                  aria-hidden="true"
                                />
                              )
                            ) : (
                              <Clock
                                className="w-4 h-4 text-[#A8A29E]"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`text-xs font-semibold ${
                                  isCurrent
                                    ? 'text-[#1B3B6F]'
                                    : isDone
                                      ? 'text-[#1C1917]'
                                      : 'text-[#57534E]'
                                }`}
                              >
                                {stage.label}
                              </span>
                              {isCurrent && (
                                <span className="text-[11px] font-medium text-[#1B3B6F]">
                                  Current Stage
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#57534E] mt-0.5">
                              {stage.summary}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}

                <div className="pt-3 border-t border-[#DFDBD2] flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>Filed: {formatDateTime(trackedItem.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Updated: {formatDateTime(trackedItem.updatedAt)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onInspectSuggestion(trackedItem.id)}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#1B3B6F] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <span>Open Full Docket Entry</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
