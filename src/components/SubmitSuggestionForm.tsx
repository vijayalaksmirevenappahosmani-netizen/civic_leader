import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { CheckCircle2, Lock, Send } from 'lucide-react';
import {
  DEPARTMENTS,
  FIELD_LIMITS,
  IMPACT_SCOPES,
  NEIGHBORHOODS,
  type Department,
  type ImpactScope,
  type PortalLanguage,
  type Visibility,
} from '../types/civic';
import { createSuggestion } from '../lib/civicService';
import { getDepartmentLabel, getScopeLabel } from '../lib/i18n';

interface SubmitSuggestionFormProps {
  user: User | null;
  defaultNeighborhood?: string;
  defaultVisibility?: Visibility;
  preselectedDepartment?: Department;
  preselectContext?: { department: Department; appLabel: string; nonce: number } | null;
  lang?: PortalLanguage;
  onSignIn: () => Promise<void>;
  onCreated: (suggestionId: string, visibility: Visibility) => void;
}

export function SubmitSuggestionForm({
  user,
  defaultNeighborhood,
  defaultVisibility = 'public',
  preselectedDepartment,
  preselectContext,
  lang = 'en',
  onSignIn,
  onCreated,
}: SubmitSuggestionFormProps) {
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState<Department>(
    preselectedDepartment || DEPARTMENTS[0]
  );
  const [neighborhood, setNeighborhood] = useState(
    defaultNeighborhood || NEIGHBORHOODS[0]
  );
  const [locationDetail, setLocationDetail] = useState('');
  const [impactScope, setImpactScope] = useState<ImpactScope>('Neighborhood');
  const [visibility, setVisibility] = useState<Visibility>(defaultVisibility);
  const [useAnonymousDisplay, setUseAnonymousDisplay] = useState(false);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (defaultNeighborhood) {
      setNeighborhood(defaultNeighborhood);
    }
  }, [defaultNeighborhood]);

  useEffect(() => {
    setVisibility(defaultVisibility);
  }, [defaultVisibility]);

  useEffect(() => {
    if (preselectContext) {
      setDepartment(preselectContext.department);
      if (!locationDetail.trim()) {
        setLocationDetail(preselectContext.appLabel);
      }
    }
  }, [preselectContext]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const id = await createSuggestion(user, {
        title,
        description,
        department,
        neighborhood,
        locationDetail,
        impactScope,
        visibility,
        useAnonymousDisplay,
      });
      setTitle('');
      setLocationDetail('');
      setDescription('');
      setSuccessMsg(
        visibility === 'public'
          ? 'Your suggestion has been recorded in the Public Civic Docket.'
          : 'Your confidential suggestion has been routed directly to Municipal Staff.'
      );
      onCreated(id, visibility);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit suggestion.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="submit-section" className="py-16 border-t border-[#DFDBD2]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Editorial Guidelines Column */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#57534E] tracking-wide mb-2">
              Citizen Submission Box
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#1C1917] tracking-tight mb-4 text-balance">
              Propose an improvement for your neighborhood or city.
            </h2>
            <p className="text-base text-[#57534E] leading-relaxed mb-8">
              Constructive proposals help municipal planners identify street
              safety gaps, park maintenance priorities, and civic service
              improvements. Every entry receives a permanent docket code.
            </p>

            <dl className="border-t border-[#DFDBD2] divide-y divide-[#DFDBD2] text-sm">
              <div className="py-4">
                <dt className="font-semibold text-[#1C1917] mb-1">
                  01. Public Docket vs. Direct to City Hall
                </dt>
                <dd className="text-[#57534E] leading-relaxed">
                  Public suggestions invite neighbor endorsements and open
                  discussion. Private submissions are visible only to you and
                  authorized municipal staff.
                </dd>
              </div>
              <div className="py-4">
                <dt className="font-semibold text-[#1C1917] mb-1">
                  02. Specific locations accelerate review
                </dt>
                <dd className="text-[#57534E] leading-relaxed">
                  Include cross-streets, park names, or service offices so the
                  assigned department can conduct an accurate site assessment.
                </dd>
              </div>
              <div className="py-4">
                <dt className="font-semibold text-[#1C1917] mb-1">
                  03. Verified resident accountability
                </dt>
                <dd className="text-[#57534E] leading-relaxed">
                  Google verification prevents automated spam while letting you
                  display your name or appear publicly as Verified Resident.
                </dd>
              </div>
            </dl>
          </div>

          {/* Submission Card */}
          <div className="lg:col-span-7 bg-white border border-[#DFDBD2] rounded-lg p-6 sm:p-8">
            {!user ? (
              <div className="py-8 text-center max-w-md mx-auto">
                <Lock
                  className="w-6 h-6 text-[#1B3B6F] mx-auto mb-3"
                  aria-hidden="true"
                />
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917] mb-2">
                  Verify your resident account to submit
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed mb-6">
                  Sign in with Google to file a new suggestion, endorse existing
                  neighborhood proposals, and receive status updates on your
                  personal ledger.
                </p>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="px-5 py-2.5 min-h-[44px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
                >
                  Sign In with Google to Continue
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex items-center justify-between gap-4 border-b border-[#DFDBD2] pb-4">
                  <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                    New Municipal Suggestion
                  </h3>
                  <span className="text-xs text-[#57534E] truncate max-w-[220px]">
                    Filing as {user.displayName || user.email}
                  </span>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-sm text-[#7F1D1D]"
                  >
                    {errorMsg}
                  </div>
                )}

                {successMsg && (
                  <div
                    role="status"
                    className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md text-sm text-[#14532D] flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{successMsg}</span>
                  </div>
                )}

                <div>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <label
                      htmlFor="suggestion-title"
                      className="block text-sm font-medium text-[#1C1917]"
                    >
                      Proposal Title
                    </label>
                    <span className="font-mono text-xs tabular-nums text-[#57534E]">
                      {title.length}/{FIELD_LIMITS.titleMax}
                    </span>
                  </div>
                  <input
                    id="suggestion-title"
                    type="text"
                    required
                    minLength={FIELD_LIMITS.titleMin}
                    maxLength={FIELD_LIMITS.titleMax}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Add pedestrian skywalk lighting near Majestic BMTC terminal"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#1B3B6F]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="suggestion-department"
                      className="block text-sm font-medium text-[#1C1917] mb-1.5"
                    >
                      Karnataka Nodal Department
                    </label>
                    <select
                      id="suggestion-department"
                      value={department}
                      onChange={(e) =>
                        setDepartment(e.target.value as Department)
                      }
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md text-[#1C1917] focus:outline-none focus:border-[#1B3B6F]"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {getDepartmentLabel(dept, lang)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="suggestion-neighborhood"
                      className="block text-sm font-medium text-[#1C1917] mb-1.5"
                    >
                      District / City Corporation
                    </label>
                    <select
                      id="suggestion-neighborhood"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md text-[#1C1917] focus:outline-none focus:border-[#1B3B6F]"
                    >
                      {NEIGHBORHOODS.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="suggestion-location"
                      className="block text-sm font-medium text-[#1C1917] mb-1.5"
                    >
                      Street, Taluk, or Landmark (Optional)
                    </label>
                    <input
                      id="suggestion-location"
                      type="text"
                      maxLength={FIELD_LIMITS.locationDetailMax}
                      value={locationDetail}
                      onChange={(e) => setLocationDetail(e.target.value)}
                      placeholder="e.g., MG Road Metro Exit or Ward 42"
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#1B3B6F]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="suggestion-scope"
                      className="block text-sm font-medium text-[#1C1917] mb-1.5"
                    >
                      Jurisdiction Scope
                    </label>
                    <select
                      id="suggestion-scope"
                      value={impactScope}
                      onChange={(e) =>
                        setImpactScope(e.target.value as ImpactScope)
                      }
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md text-[#1C1917] focus:outline-none focus:border-[#1B3B6F]"
                    >
                      {IMPACT_SCOPES.map((scope) => (
                        <option key={scope} value={scope}>
                          {getScopeLabel(scope, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <label
                      htmlFor="suggestion-description"
                      className="block text-sm font-medium text-[#1C1917]"
                    >
                      Proposal Details & Community Benefit
                    </label>
                    <span className="font-mono text-xs tabular-nums text-[#57534E]">
                      {description.length}/{FIELD_LIMITS.descriptionMax}
                    </span>
                  </div>
                  <textarea
                    id="suggestion-description"
                    required
                    rows={4}
                    minLength={FIELD_LIMITS.descriptionMin}
                    maxLength={FIELD_LIMITS.descriptionMax}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the issue or opportunity, who benefits, and practical steps the municipality could consider..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md text-[#1C1917] placeholder:text-[#78716C] leading-relaxed focus:outline-none focus:border-[#1B3B6F]"
                  />
                </div>

                {/* Visibility & Identity Controls */}
                <div className="pt-2 border-t border-[#DFDBD2] space-y-4">
                  <div>
                    <span className="block text-sm font-medium text-[#1C1917] mb-2">
                      Filing Visibility
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setVisibility('public')}
                        className={`text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
                          visibility === 'public'
                            ? 'bg-[#EFECE4] border-[#1B3B6F] text-[#1C1917]'
                            : 'bg-white border-[#DFDBD2] text-[#57534E] hover:border-[#A8A29E]'
                        }`}
                      >
                        <div className="text-sm font-semibold text-[#1C1917]">
                          Public Civic Docket
                        </div>
                        <div className="text-xs text-[#57534E] mt-0.5">
                          Open to community endorsements and notes.
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setVisibility('private')}
                        className={`text-left p-3.5 rounded-md border transition-colors cursor-pointer ${
                          visibility === 'private'
                            ? 'bg-[#EFECE4] border-[#1B3B6F] text-[#1C1917]'
                            : 'bg-white border-[#DFDBD2] text-[#57534E] hover:border-[#A8A29E]'
                        }`}
                      >
                        <div className="text-sm font-semibold text-[#1C1917]">
                          Direct to City Hall (Private)
                        </div>
                        <div className="text-xs text-[#57534E] mt-0.5">
                          Visible only to you and municipal staff.
                        </div>
                      </button>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={useAnonymousDisplay}
                      onChange={(e) => setUseAnonymousDisplay(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#1B3B6F]"
                    />
                    <span className="text-xs text-[#57534E] leading-relaxed">
                      Display publicly as{' '}
                      <strong className="font-semibold text-[#1C1917]">
                        Verified Resident
                      </strong>{' '}
                      instead of my account name (your email is never shown
                      publicly).
                    </span>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {submitting ? 'Filing Proposal...' : 'File Suggestion'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
