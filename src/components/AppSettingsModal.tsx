import { useEffect, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  Check,
  Copy,
  Download,
  Lock,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  X,
} from 'lucide-react';
import {
  NEIGHBORHOODS,
  type PortalLanguage,
  type PortalMode,
  type SortOption,
  type Suggestion,
  type Visibility,
} from '../types/civic';
import { getPrivateProfile, upsertPrivateProfile } from '../lib/civicService';

export interface UserAppSettings {
  compactDensity: boolean;
  defaultSort: SortOption;
  defaultVisibility: Visibility;
  language: PortalLanguage;
}

interface AppSettingsModalProps {
  user: User;
  isAdmin: boolean;
  portalMode: PortalMode;
  mySuggestions: Suggestion[];
  endorsedCount: number;
  appSettings: UserAppSettings;
  onUpdateAppSettings: (next: UserAppSettings) => void;
  onSwitchPortal: (mode: PortalMode) => void;
  onUpdatedNeighborhood: (neighborhood: string) => void;
  onSignOut: () => Promise<void>;
  onSwitchAccount: () => Promise<void>;
  onClose: () => void;
}

type SettingsTab = 'account' | 'profile' | 'preferences' | 'data';

export function AppSettingsModal({
  user,
  isAdmin,
  portalMode,
  mySuggestions,
  endorsedCount,
  appSettings,
  onUpdateAppSettings,
  onSwitchPortal,
  onUpdatedNeighborhood,
  onSignOut,
  onSwitchAccount,
  onClose,
}: AppSettingsModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('account');
  const [neighborhood, setNeighborhood] = useState<string>(NEIGHBORHOODS[0]);
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const profile = await getPrivateProfile(user.uid);
        if (active && profile) {
          if (profile.preferredNeighborhood) {
            setNeighborhood(profile.preferredNeighborhood);
          }
          setEmailUpdates(profile.emailUpdatesEnabled);
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Unable to load settings.'
          );
        }
      } finally {
        if (active) setLoadingProfile(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [user.uid]);

  async function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setSavedNotice(null);
    setErrorMsg(null);
    try {
      await upsertPrivateProfile(user, neighborhood, emailUpdates);
      onUpdatedNeighborhood(neighborhood);
      setSavedNotice('Ward and notification preferences saved.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to save settings.'
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleCopyUid() {
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  }

  function handleExportCsv() {
    const header = [
      'ReferenceCode',
      'Title',
      'Department',
      'Neighborhood',
      'Status',
      'Visibility',
      'Endorsements',
      'OfficialResponse',
    ];
    const escapeCell = (val: string | number) =>
      `"${String(val).replaceAll('"', '""')}"`;

    const rows = mySuggestions.map((s) =>
      [
        escapeCell(s.referenceCode),
        escapeCell(s.title),
        escapeCell(s.department),
        escapeCell(s.neighborhood),
        escapeCell(s.status),
        escapeCell(s.visibility),
        escapeCell(s.endorsementCount),
        escapeCell(s.officialResponse || ''),
      ].join(',')
    );

    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `civic-ledger-submissions.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setSavedNotice('Downloaded your submissions CSV.');
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-[1px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#DFDBD2] rounded-lg w-full max-w-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#DFDBD2] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal
              className="w-5 h-5 text-[#1B3B6F]"
              aria-hidden="true"
            />
            <h2
              id="app-settings-title"
              className="font-serif text-xl font-semibold text-[#1C1917]"
            >
              Settings & Account
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md text-[#57534E] hover:text-[#1C1917] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 pt-3 border-b border-[#DFDBD2] bg-[#F8F6F1] flex flex-wrap gap-2">
          {(
            [
              ['account', 'Account & Logout'],
              ['profile', 'Ward & Alerts'],
              ['preferences', 'Display'],
              ['data', 'My Activity & Export'],
            ] as const
          ).map(([tabKey, label]) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => {
                setActiveTab(tabKey);
                setSavedNotice(null);
              }}
              className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tabKey
                  ? 'border-[#1B3B6F] text-[#1B3B6F] bg-white rounded-t-md'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-5">
          {errorMsg && (
            <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-xs text-[#7F1D1D]">
              {errorMsg}
            </div>
          )}

          {savedNotice && (
            <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md text-xs text-[#14532D] flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          {/* Tab 1: Account & Logout */}
          {activeTab === 'account' && (
            <div className="space-y-5">
              <div className="p-4 bg-[#F8F6F1] border border-[#DFDBD2] rounded-lg space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#1C1917]">
                      {user.displayName || 'Verified User'}
                    </div>
                    <div className="text-xs text-[#57534E]">{user.email}</div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B6F]">
                    {isAdmin ? (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Authorized Government Staff</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>Public Resident</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#DFDBD2] flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-[#57534E]">
                    User ID:{' '}
                    <code className="font-mono text-[#1C1917]">{user.uid}</code>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyUid()}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] text-xs font-medium bg-white border border-[#DFDBD2] rounded-md hover:border-[#1B3B6F] cursor-pointer"
                  >
                    {copiedUid ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#14532D]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy ID</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {isAdmin && (
                <div className="p-4 border border-[#DFDBD2] rounded-lg flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-[#1C1917]">
                      Active Workspace Portal
                    </div>
                    <div className="text-xs text-[#57534E]">
                      Switch between Public Resident view and Government Staff
                      Triage view.
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 p-1 bg-[#F8F6F1] border border-[#DFDBD2] rounded-md">
                    <button
                      type="button"
                      onClick={() => onSwitchPortal('resident')}
                      className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                        portalMode === 'resident'
                          ? 'bg-white text-[#1C1917] shadow-sm'
                          : 'text-[#57534E]'
                      }`}
                    >
                      Resident
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchPortal('staff')}
                      className={`px-3 py-1.5 text-xs font-medium rounded cursor-pointer ${
                        portalMode === 'staff'
                          ? 'bg-[#1B3B6F] text-white shadow-sm'
                          : 'text-[#57534E]'
                      }`}
                    >
                      Staff
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#DFDBD2]">
                <button
                  type="button"
                  onClick={() => void onSwitchAccount()}
                  className="px-4 py-2 min-h-[40px] text-sm font-medium bg-white border border-[#DFDBD2] text-[#1C1917] rounded-md hover:border-[#1B3B6F] cursor-pointer"
                >
                  Switch Google Account
                </button>
                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-sm font-medium bg-[#7F1D1D] text-white rounded-md hover:bg-[#991B1B] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Ward & Notifications */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-5">
              {loadingProfile ? (
                <p className="text-sm text-[#57534E] py-4">
                  Loading saved profile...
                </p>
              ) : (
                <>
                  <div className="p-3.5 bg-[#F8F6F1] border border-[#DFDBD2] rounded-md text-xs text-[#57534E] flex items-start gap-2.5">
                    <Lock className="w-4 h-4 text-[#1B3B6F] shrink-0 mt-0.5" />
                    <span>
                      Your email and home ward are stored privately in your
                      resident record and never published on public suggestions.
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="settings-ward"
                      className="block text-sm font-medium text-[#1C1917] mb-1.5"
                    >
                      Home District / Zone (Karnataka)
                    </label>
                    <select
                      id="settings-ward"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
                    >
                      {NEIGHBORHOODS.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={emailUpdates}
                      onChange={(e) => setEmailUpdates(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#1B3B6F]"
                    />
                    <span className="text-sm text-[#57534E]">
                      Receive municipal status updates when departments respond to
                      my filed suggestions.
                    </span>
                  </label>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="px-4 py-2 min-h-[40px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] disabled:opacity-50 cursor-pointer"
                    >
                      {savingProfile ? 'Saving...' : 'Save Ward & Alerts'}
                    </button>
                  </div>
                </>
              )}
            </form>
          )}

          {/* Tab 3: Display & Language */}
          {activeTab === 'preferences' && (
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="settings-language"
                  className="block text-sm font-medium text-[#1C1917] mb-1.5"
                >
                  Portal Language / ಭಾಷೆ
                </label>
                <select
                  id="settings-language"
                  value={appSettings.language}
                  onChange={(e) => {
                    onUpdateAppSettings({
                      ...appSettings,
                      language: e.target.value as PortalLanguage,
                    });
                    setSavedNotice('Portal language updated.');
                  }}
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
                >
                  <option value="en">English (Karnataka Janaspandana)</option>
                  <option value="kn">ಕನ್ನಡ (Kannada)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="settings-default-sort"
                  className="block text-sm font-medium text-[#1C1917] mb-1.5"
                >
                  Default Docket Sort Order
                </label>
                <select
                  id="settings-default-sort"
                  value={appSettings.defaultSort}
                  onChange={(e) => {
                    onUpdateAppSettings({
                      ...appSettings,
                      defaultSort: e.target.value as SortOption,
                    });
                    setSavedNotice('Default sort order updated.');
                  }}
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
                >
                  <option value="most_endorsed">Most Endorsed First</option>
                  <option value="newest">Newest Submissions First</option>
                  <option value="recently_updated">
                    Recently Updated by Staff
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="settings-default-vis"
                  className="block text-sm font-medium text-[#1C1917] mb-1.5"
                >
                  Default Submission Visibility
                </label>
                <select
                  id="settings-default-vis"
                  value={appSettings.defaultVisibility}
                  onChange={(e) => {
                    onUpdateAppSettings({
                      ...appSettings,
                      defaultVisibility: e.target.value as Visibility,
                    });
                    setSavedNotice('Default visibility preference saved.');
                  }}
                  className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#F8F6F1] border border-[#DFDBD2] rounded-md"
                >
                  <option value="public">
                    Public Civic Docket (Open to community endorsements)
                  </option>
                  <option value="private">
                    Direct to City Hall (Private to staff & you)
                  </option>
                </select>
              </div>

              <label className="flex items-start gap-3 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={appSettings.compactDensity}
                  onChange={(e) => {
                    onUpdateAppSettings({
                      ...appSettings,
                      compactDensity: e.target.checked,
                    });
                    setSavedNotice('Docket reading density updated.');
                  }}
                  className="mt-0.5 w-4 h-4 accent-[#1B3B6F]"
                />
                <span className="text-sm text-[#57534E]">
                  Use compact docket rows (fits more proposals on screen at once).
                </span>
              </label>
            </div>
          )}

          {/* Tab 4: Activity & Export */}
          {activeTab === 'data' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-[#F8F6F1] border border-[#DFDBD2] rounded-md">
                  <div className="text-xs text-[#57534E] mb-1">
                    Proposals Submitted
                  </div>
                  <div className="font-mono text-2xl font-semibold tabular-nums text-[#1C1917]">
                    {mySuggestions.length}
                  </div>
                </div>
                <div className="p-4 bg-[#F8F6F1] border border-[#DFDBD2] rounded-md">
                  <div className="text-xs text-[#57534E] mb-1">
                    Proposals Endorsed
                  </div>
                  <div className="font-mono text-2xl font-semibold tabular-nums text-[#1B3B6F]">
                    {endorsedCount}
                  </div>
                </div>
              </div>

              <div className="p-4 border border-[#DFDBD2] rounded-md flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-[#1C1917]">
                    Export My Civic Ledger
                  </div>
                  <div className="text-xs text-[#57534E]">
                    Download all your submitted proposals and official municipal
                    responses as a CSV spreadsheet.
                  </div>
                </div>
                <button
                  type="button"
                  disabled={mySuggestions.length === 0}
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] disabled:opacity-50 cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download CSV</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
