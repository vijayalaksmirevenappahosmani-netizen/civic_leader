import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Building2,
  Database,
  Lock,
  LogOut,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  ThumbsUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { auth, signInWithGoogle, signOutUser } from './lib/firebase';
import {
  checkIsAdmin,
  getPrivateProfile,
  seedSampleMunicipalDocket,
  subscribeAllSuggestionsForAdmin,
  subscribeMySuggestions,
  subscribePublicSuggestions,
  subscribeUserEndorsedIds,
  toggleEndorsement,
} from './lib/civicService';
import {
  DEPARTMENTS,
  NEIGHBORHOODS,
  SUGGESTION_STATUSES,
  TERMINAL_STATUSES,
  type Department,
  type PortalLanguage,
  type PortalMode,
  type SortOption,
  type Suggestion,
  type WorkspaceView,
} from './types/civic';
import {
  UI_COPY,
  getDepartmentLabel,
  getElapsedDays,
  getScopeLabel,
  getStatusLabel,
} from './lib/i18n';
import { TopBar } from './components/TopBar';
import { KarnatakaSeal } from './components/KarnatakaSeal';
import {
  KarnatakaAppsDirectory,
  type KarnatakaOfficialApp,
} from './components/KarnatakaAppsDirectory';
import { DistrictBreakdownPanel } from './components/DistrictBreakdownPanel';
import { StatusMark } from './components/StatusMark';
import { DepartmentOverview } from './components/DepartmentOverview';
import { SubmitSuggestionForm } from './components/SubmitSuggestionForm';
import { SuggestionDetailModal } from './components/SuggestionDetailModal';
import {
  AppSettingsModal,
  type UserAppSettings,
} from './components/AppSettingsModal';
import { PortalLoginModal } from './components/PortalLoginModal';
import { StaffDirectoryModal } from './components/StaffDirectoryModal';
import { TrackIssueSection } from './components/TrackIssueSection';

const SETTINGS_STORAGE_KEY = 'civic_ledger_settings_v1';

function loadSavedSettings(): UserAppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserAppSettings>;
      return {
        compactDensity: Boolean(parsed.compactDensity),
        defaultSort:
          parsed.defaultSort === 'newest' ||
          parsed.defaultSort === 'recently_updated'
            ? parsed.defaultSort
            : 'most_endorsed',
        defaultVisibility:
          parsed.defaultVisibility === 'private' ? 'private' : 'public',
        language: parsed.language === 'kn' ? 'kn' : 'en',
      };
    }
  } catch {
    // Fallback to defaults
  }
  return {
    compactDensity: false,
    defaultSort: 'most_endorsed',
    defaultVisibility: 'public',
    language: 'en',
  };
}

function formatShortDate(ts?: { toDate?: () => Date }): string {
  if (!ts?.toDate) return 'Just now';
  return ts.toDate().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [portalMode, setPortalMode] = useState<PortalMode>('resident');

  const [publicSuggestions, setPublicSuggestions] = useState<Suggestion[]>([]);
  const [mySuggestions, setMySuggestions] = useState<Suggestion[]>([]);
  const [adminSuggestions, setAdminSuggestions] = useState<Suggestion[]>([]);
  const [endorsedIds, setEndorsedIds] = useState<Set<string>>(new Set());

  const [loadingDocket, setLoadingDocket] = useState(true);
  const [docketError, setDocketError] = useState<string | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);

  // Filters & Workspace State
  const [activeView, setActiveView] = useState<WorkspaceView>('docket');
  const [staffQuickFilter, setStaffQuickFilter] = useState<
    'all' | 'needs_review' | 'confidential' | 'resolved'
  >('needs_review');
  const [appSettings, setAppSettings] = useState<UserAppSettings>(() =>
    loadSavedSettings()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [neighborhoodFilter, setNeighborhoodFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>(
    () => loadSavedSettings().defaultSort
  );

  // Modals & Preferences
  const [selectedSuggestionId, setSelectedSuggestionId] = useState<
    string | null
  >(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showPortalModal, setShowPortalModal] = useState(false);
  const [showStaffDirModal, setShowStaffDirModal] = useState(false);
  const [staffWarningUid, setStaffWarningUid] = useState<string | null>(null);
  const [preferredNeighborhood, setPreferredNeighborhood] = useState<
    string | undefined
  >(undefined);
  const [seeding, setSeeding] = useState(false);
  const [pendingEndorseId, setPendingEndorseId] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [preselectContext, setPreselectContext] = useState<{
    department: Department;
    appLabel: string;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setIsAdmin(false);
        setPortalMode('resident');
        setActiveView('docket');
        setMySuggestions([]);
        setAdminSuggestions([]);
        setEndorsedIds(new Set());
        setPreferredNeighborhood(undefined);
        setStaffWarningUid(null);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady) return;
    setLoadingDocket(true);
    const unsubPublic = subscribePublicSuggestions(
      (rows) => {
        setPublicSuggestions(rows);
        setLoadingDocket(false);
        setDocketError(null);
      },
      (err) => {
        setDocketError(err.message);
        setLoadingDocket(false);
      }
    );
    return () => unsubPublic();
  }, [authReady]);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;

    void checkIsAdmin(user)
      .then((adminStatus) => {
        if (active) setIsAdmin(adminStatus);
      })
      .catch(() => {
        if (active) setIsAdmin(false);
      });

    void getPrivateProfile(user.uid)
      .then((profile) => {
        if (active && profile?.preferredNeighborhood) {
          setPreferredNeighborhood(profile.preferredNeighborhood);
        }
      })
      .catch(() => {
        // Private profile optional before first save
      });

    const unsubMine = subscribeMySuggestions(
      user.uid,
      (rows) => setMySuggestions(rows),
      (err) => setDocketError(err.message)
    );

    const unsubEndorsed = subscribeUserEndorsedIds(
      user.uid,
      (ids) => setEndorsedIds(ids),
      (err) => setDocketError(err.message)
    );

    return () => {
      active = false;
      unsubMine();
      unsubEndorsed();
    };
  }, [authReady, user]);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    const unsubAdmin = subscribeAllSuggestionsForAdmin(
      (rows) => setAdminSuggestions(rows),
      (err) => setDocketError(err.message)
    );
    return () => unsubAdmin();
  }, [authReady, user, isAdmin]);

  async function handleLoginForPortal(targetMode: PortalMode) {
    setAuthNotice(null);
    setStaffWarningUid(null);
    let currentUser = user;
    if (!currentUser) {
      currentUser = await signInWithGoogle();
    }
    const adminAuthorized = await checkIsAdmin(currentUser);
    setIsAdmin(adminAuthorized);

    if (targetMode === 'staff') {
      if (adminAuthorized) {
        setPortalMode('staff');
        setActiveView('staff_triage');
        setShowPortalModal(false);
        handleNavigateSection('docket-section');
      } else {
        setPortalMode('resident');
        setStaffWarningUid(currentUser.uid);
        setShowPortalModal(true);
      }
    } else {
      setPortalMode('resident');
      setActiveView('docket');
      setShowPortalModal(false);
      handleNavigateSection('docket-section');
    }
  }

  async function handleSignInResidentQuick() {
    setAuthNotice(null);
    try {
      await handleLoginForPortal('resident');
    } catch (err) {
      setAuthNotice(
        err instanceof Error ? err.message : 'Google sign-in was cancelled.'
      );
    }
  }

  async function handleSignOut() {
    await signOutUser();
    setPortalMode('resident');
    setActiveView('docket');
    setShowSettingsModal(false);
  }

  async function handleSwitchAccount() {
    await handleSignOut();
    setShowPortalModal(true);
  }

  function handleUpdateAppSettings(next: UserAppSettings) {
    setAppSettings(next);
    setSortBy(next.defaultSort);
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }

  function handleToggleLanguage(nextLang: PortalLanguage) {
    handleUpdateAppSettings({
      ...appSettings,
      language: nextLang,
    });
  }

  function handleSwitchPortal(mode: PortalMode) {
    if (mode === 'staff') {
      if (!user || !isAdmin) {
        setStaffWarningUid(user && !isAdmin ? user.uid : null);
        setShowPortalModal(true);
        return;
      }
      setPortalMode('staff');
      setActiveView('staff_triage');
    } else {
      setPortalMode('resident');
      setActiveView('docket');
    }
  }

  function handleNavigateSection(sectionId: string, view?: WorkspaceView) {
    if (view) {
      if ((view === 'my_ledger' || view === 'staff_triage') && !user) {
        setShowPortalModal(true);
        return;
      }
      setActiveView(view);
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handlePrimaryTopAction() {
    if (!user) {
      setShowPortalModal(true);
    } else if (isAdmin && portalMode === 'staff') {
      handleNavigateSection('docket-section', 'staff_triage');
    } else {
      handleNavigateSection('submit-section');
    }
  }

  async function handleToggleEndorse(suggestion: Suggestion) {
    if (!user) {
      setShowPortalModal(true);
      return;
    }
    if (TERMINAL_STATUSES.includes(suggestion.status)) return;
    setPendingEndorseId(suggestion.id);
    try {
      const currentlyEndorsed = endorsedIds.has(suggestion.id);
      await toggleEndorsement(user, suggestion, currentlyEndorsed);
    } catch (err) {
      setDocketError(
        err instanceof Error ? err.message : 'Unable to update endorsement.'
      );
    } finally {
      setPendingEndorseId(null);
    }
  }

  async function handleSeedDocket() {
    if (!user || !isAdmin) return;
    setSeeding(true);
    setDocketError(null);
    try {
      await seedSampleMunicipalDocket(user);
    } catch (err) {
      setDocketError(
        err instanceof Error ? err.message : 'Unable to seed sample docket.'
      );
    } finally {
      setSeeding(false);
    }
  }

  const inStaffPortal = Boolean(user && isAdmin && portalMode === 'staff');

  const allAccessibleSuggestions = useMemo(() => {
    const map = new Map<string, Suggestion>();
    publicSuggestions.forEach((s) => map.set(s.id, s));
    mySuggestions.forEach((s) => map.set(s.id, s));
    adminSuggestions.forEach((s) => map.set(s.id, s));
    return Array.from(map.values());
  }, [publicSuggestions, mySuggestions, adminSuggestions]);

  const selectedSuggestion = useMemo(
    () =>
      selectedSuggestionId
        ? allAccessibleSuggestions.find((s) => s.id === selectedSuggestionId) ||
          null
        : null,
    [selectedSuggestionId, allAccessibleSuggestions]
  );

  const activeSourceList = useMemo(() => {
    if (activeView === 'my_ledger') return mySuggestions;
    if (activeView === 'staff_triage' && isAdmin) return adminSuggestions;
    return publicSuggestions;
  }, [
    activeView,
    isAdmin,
    publicSuggestions,
    mySuggestions,
    adminSuggestions,
  ]);

  const filteredSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeSourceList.filter((item) => {
      if (activeView === 'staff_triage') {
        if (
          staffQuickFilter === 'needs_review' &&
          item.status !== 'Submitted' &&
          item.status !== 'Under Review'
        ) {
          return false;
        }
        if (
          staffQuickFilter === 'confidential' &&
          item.visibility !== 'private'
        ) {
          return false;
        }
        if (
          staffQuickFilter === 'resolved' &&
          !TERMINAL_STATUSES.includes(item.status)
        ) {
          return false;
        }
      }

      if (departmentFilter !== 'All' && item.department !== departmentFilter) {
        return false;
      }
      if (statusFilter !== 'All' && item.status !== statusFilter) {
        return false;
      }
      if (
        neighborhoodFilter !== 'All' &&
        item.neighborhood !== neighborhoodFilter
      ) {
        return false;
      }
      if (q.length > 0) {
        const haystack =
          `${item.referenceCode} ${item.title} ${item.description} ${item.neighborhood} ${item.locationDetail || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'most_endorsed') {
        if (b.endorsementCount !== a.endorsementCount) {
          return b.endorsementCount - a.endorsementCount;
        }
      }
      if (sortBy === 'recently_updated') {
        const ua = a.updatedAt?.toMillis?.() ?? 0;
        const ub = b.updatedAt?.toMillis?.() ?? 0;
        return ub - ua;
      }
      const ca = a.createdAt?.toMillis?.() ?? 0;
      const cb = b.createdAt?.toMillis?.() ?? 0;
      return cb - ca;
    });

    return list;
  }, [
    activeSourceList,
    activeView,
    staffQuickFilter,
    departmentFilter,
    statusFilter,
    neighborhoodFilter,
    searchQuery,
    sortBy,
  ]);

  // 4-Column Summary Metrics adapted to active portal
  const kpiMetrics = useMemo(() => {
    if (inStaffPortal) {
      const pendingReview = adminSuggestions.filter(
        (s) => s.status === 'Submitted' || s.status === 'Under Review'
      ).length;
      const confidentialCount = adminSuggestions.filter(
        (s) => s.visibility === 'private'
      ).length;
      const activeProjects = adminSuggestions.filter(
        (s) => s.status === 'Planned' || s.status === 'In Progress'
      ).length;
      const resolvedCount = adminSuggestions.filter((s) =>
        TERMINAL_STATUSES.includes(s.status)
      ).length;
      return {
        col1Label: 'Pending Staff Triage',
        col1Val: pendingReview,
        col2Label: 'Confidential City Hall Inbox',
        col2Val: confidentialCount,
        col3Label: 'Planned & In Progress',
        col3Val: activeProjects,
        col4Label: 'Resolved & Closed',
        col4Val: resolvedCount,
      };
    }

    const openCount = publicSuggestions.filter(
      (s) => s.status === 'Submitted' || s.status === 'Under Review'
    ).length;
    const activePlanningCount = publicSuggestions.filter(
      (s) => s.status === 'Planned' || s.status === 'In Progress'
    ).length;
    const completedCount = publicSuggestions.filter(
      (s) => s.status === 'Completed'
    ).length;
    const totalEndorsements = publicSuggestions.reduce(
      (sum, s) => sum + (s.endorsementCount || 0),
      0
    );
    return {
      col1Label: 'Open & Under Review',
      col1Val: openCount,
      col2Label: 'Planned & In Progress',
      col2Val: activePlanningCount,
      col3Label: 'Completed Initiatives',
      col3Val: completedCount,
      col4Label: 'Resident Endorsements',
      col4Val: totalEndorsements,
    };
  }, [inStaffPortal, publicSuggestions, adminSuggestions]);

  function handleDepartmentFilterFromDirectory(dept: Department) {
    setActiveView(inStaffPortal ? 'staff_triage' : 'docket');
    setDepartmentFilter(dept);
    handleNavigateSection('docket-section');
  }

  function handleSuggestForKarnatakaApp(app: KarnatakaOfficialApp) {
    setPreselectContext({
      department: app.mappedDepartment,
      appLabel: `App #${app.appId}: ${app.name}`,
      nonce: Date.now(),
    });
    handleNavigateSection('submit-section');
  }

  const lang = appSettings.language;
  const copy = UI_COPY[lang];

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#1C1917]">
      <TopBar
        user={user}
        isAdmin={isAdmin}
        portalMode={portalMode}
        lang={lang}
        onNavigateSection={handleNavigateSection}
        onPrimaryAction={handlePrimaryTopAction}
      />

      {/* Official Karnataka Helpline & Language Strip */}
      <div className="bg-[#EFECE4] border-b border-[#DFDBD2]">
        <div className="max-w-6xl mx-auto px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
          <span>{copy.serviceStrip}</span>
          <div
            role="group"
            aria-label="Portal language selector"
            className="inline-flex items-center gap-1 bg-white border border-[#DFDBD2] rounded-md p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => handleToggleLanguage('en')}
              className={`px-2 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#1B3B6F] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => handleToggleLanguage('kn')}
              className={`px-2 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                lang === 'kn'
                  ? 'bg-[#1B3B6F] text-white'
                  : 'text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              ಕನ್ನಡ
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1">
        {/* Institutional Hero Split */}
        <section className="max-w-6xl mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="flex items-center gap-3 mb-4">
                <KarnatakaSeal className="w-10 h-10 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[#1B3B6F] tracking-wide">
                    {inStaffPortal
                      ? 'Janaspandana Nodal Officer Console · Government of Karnataka'
                      : copy.heroKicker}
                  </p>
                  <p className="text-xs text-[#57534E]">
                    {copy.portalSubtitle}
                  </p>
                </div>
              </div>
              <h1
                className="font-serif font-semibold text-[#1C1917] tracking-tight leading-[1.12] mb-5 text-balance"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.2rem)' }}
              >
                {inStaffPortal ? copy.heroStaffHeadline : copy.heroHeadline}
              </h1>
              <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-xl mb-8">
                {inStaffPortal ? copy.heroStaffBody : copy.heroBody}
              </p>

              {!user ? (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void handleLoginForPortal('resident')}
                    className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
                  >
                    <Users className="w-4 h-4" aria-hidden="true" />
                    <span>{copy.publicLoginBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleLoginForPortal('staff')}
                    className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] text-sm font-medium text-[#1C1917] bg-white border border-[#DFDBD2] rounded-md hover:border-[#1B3B6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#1B3B6F]" aria-hidden="true" />
                    <span>{copy.staffLoginBtn}</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      handleNavigateSection(
                        inStaffPortal ? 'docket-section' : 'submit-section'
                      )
                    }
                    className="px-5 py-3 min-h-[44px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
                  >
                    {inStaffPortal
                      ? 'Open Staff Triage Queue'
                      : copy.submitSuggestionBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleNavigateSection('docket-section', 'docket')
                    }
                    className="px-5 py-3 min-h-[44px] text-sm font-medium text-[#1C1917] bg-white border border-[#DFDBD2] rounded-md hover:border-[#1B3B6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
                  >
                    {copy.browseDocketBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigateSection('track-section')}
                    className="px-4 py-3 min-h-[44px] text-sm font-medium text-[#1B3B6F] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copy.trackIssueBtn}
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 flex flex-col">
              <figure className="flex-1 flex flex-col">
                <div className="flex-1 min-h-[260px] lg:min-h-[360px] bg-[#EFECE4] border border-[#DFDBD2] rounded-lg overflow-hidden">
                  {!heroImgError ? (
                    <img
                      src="/src/assets/images/civic_hall_hero_1796374295495.jpg"
                      alt="Karnataka civic secretariat plaza with citizens walking across stone courtyard"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full lg:h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-[#57534E]">
                      <Building2 className="w-10 h-10 mb-3" />
                      <span className="font-serif text-lg text-[#1C1917]">
                        Vidhana Soudha Civic Desk
                      </span>
                    </div>
                  )}
                </div>
                <figcaption className="text-xs text-[#57534E] italic font-serif mt-2.5">
                  Fig. 1 — Official Karnataka Government App #200: Janaspandana
                  (iPGRS) · Android, iOS & Web Portal · EDCS / Vidhana Soudha,
                  Bengaluru.
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Full-Width 4-Column Civic Ledger Summary Strip */}
        <section
          aria-label="Municipal docket summary metrics"
          className="border-y border-[#DFDBD2] bg-white"
        >
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#DFDBD2]">
              <div className="py-5 lg:pr-6">
                <div className="text-xs text-[#57534E] mb-1">
                  {kpiMetrics.col1Label}
                </div>
                <div className="font-mono text-2xl font-medium tabular-nums text-[#1C1917]">
                  {kpiMetrics.col1Val}
                </div>
              </div>
              <div className="py-5 lg:px-6">
                <div className="text-xs text-[#57534E] mb-1">
                  {kpiMetrics.col2Label}
                </div>
                <div className="font-mono text-2xl font-medium tabular-nums text-[#1B3B6F]">
                  {kpiMetrics.col2Val}
                </div>
              </div>
              <div className="py-5 lg:px-6">
                <div className="text-xs text-[#57534E] mb-1">
                  {kpiMetrics.col3Label}
                </div>
                <div className="font-mono text-2xl font-medium tabular-nums text-[#14532D]">
                  {kpiMetrics.col3Val}
                </div>
              </div>
              <div className="py-5 lg:pl-6">
                <div className="text-xs text-[#57534E] mb-1">
                  {kpiMetrics.col4Label}
                </div>
                <div className="font-mono text-2xl font-medium tabular-nums text-[#1C1917]">
                  {kpiMetrics.col4Val}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Official Karnataka Government App Store Directory (apps.karnataka.gov.in/app/200/en reference) */}
        <KarnatakaAppsDirectory
          lang={lang}
          suggestions={publicSuggestions}
          onSuggestForApp={handleSuggestForKarnatakaApp}
          onFilterDocketByDepartment={handleDepartmentFilterFromDirectory}
        />

        {/* Main Civic Docket & Workspace */}
        <section id="docket-section" className="py-12">
          <div className="max-w-6xl mx-auto px-6 space-y-6">
            {/* Dual-Portal Account & Role Bar */}
            <div className="bg-white border border-[#DFDBD2] rounded-lg px-5 py-4 flex flex-wrap items-center justify-between gap-4">
              {user ? (
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="font-semibold text-[#1C1917]">
                    {user.displayName || user.email}
                  </span>
                  <span aria-hidden="true" className="text-[#A8A29E]">
                    ·
                  </span>
                  {inStaffPortal ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3B6F]">
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Government Staff Portal</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E]">
                      <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Public Resident Portal</span>
                    </span>
                  )}
                  {preferredNeighborhood && (
                    <>
                      <span aria-hidden="true" className="text-[#A8A29E]">
                        ·
                      </span>
                      <span className="text-xs text-[#57534E]">
                        District: {preferredNeighborhood}
                      </span>
                    </>
                  )}
                </div>
              ) : (
                <div className="text-sm text-[#57534E]">
                  Select a login portal to file Karnataka Janaspandana
                  suggestions or access nodal staff triage tools.
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {user ? (
                  <>
                    {/* Portal Switcher for Staff / Portal Info */}
                    {isAdmin ? (
                      <div className="inline-flex items-center gap-1 p-1 bg-[#F8F6F1] border border-[#DFDBD2] rounded-md">
                        <button
                          type="button"
                          onClick={() => handleSwitchPortal('resident')}
                          className={`px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            portalMode === 'resident'
                              ? 'bg-white text-[#1C1917] shadow-sm'
                              : 'text-[#57534E] hover:text-[#1C1917]'
                          }`}
                        >
                          Resident Portal
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSwitchPortal('staff')}
                          className={`px-2.5 py-1.5 min-h-[34px] text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            portalMode === 'staff'
                              ? 'bg-[#1B3B6F] text-white shadow-sm'
                              : 'text-[#57534E] hover:text-[#1C1917]'
                          }`}
                        >
                          Staff Portal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setStaffWarningUid(user.uid);
                          setShowPortalModal(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#57534E] bg-[#F8F6F1] border border-[#DFDBD2] rounded-md hover:border-[#1B3B6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Staff Login</span>
                      </button>
                    )}

                    {inStaffPortal && (
                      <>
                        <button
                          type="button"
                          onClick={() => setShowStaffDirModal(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium bg-[#EFECE4] text-[#1C1917] border border-[#DFDBD2] rounded-md hover:border-[#1B3B6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Staff Directory</span>
                        </button>
                        {publicSuggestions.length === 0 && (
                          <button
                            type="button"
                            disabled={seeding}
                            onClick={() => void handleSeedDocket()}
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium bg-[#EFECE4] text-[#1C1917] border border-[#DFDBD2] rounded-md hover:border-[#1B3B6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Database className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {seeding
                                ? 'Populating...'
                                : 'Populate Sample Docket'}
                            </span>
                          </button>
                        )}
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowSettingsModal(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#1C1917] bg-[#F8F6F1] border border-[#DFDBD2] rounded-md hover:border-[#1B3B6F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Settings className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Settings</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSignOut()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#7F1D1D] bg-white border border-[#DFDBD2] rounded-md hover:border-[#7F1D1D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Log Out</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleLoginForPortal('resident')}
                      className="px-3.5 py-2 min-h-[40px] text-xs font-medium bg-white border border-[#1B3B6F] text-[#1B3B6F] rounded-md hover:bg-[#1B3B6F] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copy.publicLoginBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleLoginForPortal('staff')}
                      className="px-3.5 py-2 min-h-[40px] text-xs font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copy.staffLoginBtn}
                    </button>
                  </>
                )}
              </div>
            </div>

            {authNotice && (
              <div
                role="alert"
                className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-sm text-[#7F1D1D]"
              >
                {authNotice}
              </div>
            )}

            {docketError && (
              <div
                role="alert"
                className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-sm text-[#7F1D1D]"
              >
                {docketError}
              </div>
            )}

            {/* Workspace View Tabs & Filters */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Interactive Segmented Tabs */}
              <div
                role="tablist"
                aria-label="Docket views"
                className="inline-flex items-center gap-1 p-1 bg-[#EFECE4] border border-[#DFDBD2] rounded-lg self-start"
              >
                {inStaffPortal && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeView === 'staff_triage'}
                    onClick={() => setActiveView('staff_triage')}
                    className={`px-3.5 py-2 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeView === 'staff_triage'
                        ? 'bg-white text-[#1B3B6F] shadow-sm'
                        : 'text-[#57534E] hover:text-[#1C1917]'
                    }`}
                  >
                    Staff Triage ({adminSuggestions.length})
                  </button>
                )}
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === 'docket'}
                  onClick={() => setActiveView('docket')}
                  className={`px-3.5 py-2 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeView === 'docket'
                      ? 'bg-white text-[#1C1917] shadow-sm'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  Public Docket ({publicSuggestions.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === 'my_ledger'}
                  onClick={() => {
                    if (!user) {
                      setShowPortalModal(true);
                    } else {
                      setActiveView('my_ledger');
                    }
                  }}
                  className={`px-3.5 py-2 min-h-[36px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeView === 'my_ledger'
                      ? 'bg-white text-[#1C1917] shadow-sm'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  My Submissions ({mySuggestions.length})
                </button>
              </div>

              {/* Search & Filter Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search
                    className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    aria-label="Search suggestions"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search title or code..."
                    className="w-full lg:w-52 min-h-[40px] pl-9 pr-3 py-1.5 text-sm bg-white border border-[#DFDBD2] rounded-md text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:border-[#1B3B6F]"
                  />
                </div>

                <select
                  aria-label="Filter by department"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-white border border-[#DFDBD2] rounded-md text-[#1C1917] focus:outline-none focus:border-[#1B3B6F]"
                >
                  <option value="All">All Departments</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {getDepartmentLabel(dept, lang)}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-white border border-[#DFDBD2] rounded-md text-[#1C1917] focus:outline-none focus:border-[#1B3B6F]"
                >
                  <option value="All">All Statuses</option>
                  {SUGGESTION_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {getStatusLabel(st, lang)}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by Karnataka district"
                  value={neighborhoodFilter}
                  onChange={(e) => setNeighborhoodFilter(e.target.value)}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-white border border-[#DFDBD2] rounded-md text-[#1C1917] focus:outline-none focus:border-[#1B3B6F]"
                >
                  <option value="All">All Districts</option>
                  {NEIGHBORHOODS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sort suggestions"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-white border border-[#DFDBD2] rounded-md text-[#1C1917] focus:outline-none focus:border-[#1B3B6F]"
                >
                  <option value="most_endorsed">Sort: Most Endorsed</option>
                  <option value="newest">Sort: Newest</option>
                  <option value="recently_updated">
                    Sort: Recently Updated
                  </option>
                </select>
              </div>
            </div>

            {/* Karnataka District-Wise Breakdown Strip */}
            <DistrictBreakdownPanel
              suggestions={activeSourceList}
              selectedDistrict={neighborhoodFilter}
              lang={lang}
              onSelectDistrict={setNeighborhoodFilter}
            />

            {/* Staff Triage Queue Sub-Filter Bar */}
            {inStaffPortal && activeView === 'staff_triage' && (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#EFECE4] border border-[#DFDBD2] rounded-lg px-4 py-2.5">
                <span className="text-xs font-semibold text-[#1C1917]">
                  Staff Triage Inbox Filter:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ['needs_review', 'Needs Review'],
                      ['confidential', 'Confidential Direct'],
                      ['all', 'All Submissions'],
                      ['resolved', 'Resolved & Closed'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStaffQuickFilter(key)}
                      className={`px-3 py-1.5 min-h-[34px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        staffQuickFilter === key
                          ? 'bg-[#1B3B6F] text-white'
                          : 'bg-white text-[#57534E] border border-[#DFDBD2] hover:text-[#1C1917]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Docket Feed */}
            {loadingDocket ? (
              <div className="space-y-4">
                {[1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-[#DFDBD2] rounded-lg p-6 animate-pulse"
                  >
                    <div className="h-3.5 w-64 bg-[#EFECE4] rounded mb-3" />
                    <div className="h-6 w-3/4 bg-[#EFECE4] rounded mb-2" />
                    <div className="h-4 w-full bg-[#EFECE4] rounded" />
                  </div>
                ))}
              </div>
            ) : filteredSuggestions.length === 0 ? (
              <div className="bg-white border border-[#DFDBD2] rounded-lg p-12 text-center">
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917] mb-2">
                  {activeSourceList.length === 0
                    ? 'No municipal suggestions filed yet'
                    : 'No proposals match your active filters'}
                </h3>
                <p className="text-sm text-[#57534E] max-w-md mx-auto mb-6">
                  {activeSourceList.length === 0
                    ? 'Be the first resident to place a constructive proposal on the civic ledger for City Hall review.'
                    : 'Clear one or more department, status, or keyword filters to view the full municipal docket.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {activeSourceList.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setDepartmentFilter('All');
                        setStatusFilter('All');
                        setNeighborhoodFilter('All');
                        setStaffQuickFilter('all');
                      }}
                      className="px-4 py-2 min-h-[40px] text-sm font-medium bg-white border border-[#DFDBD2] text-[#1C1917] rounded-md hover:border-[#1B3B6F] cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleNavigateSection('submit-section')}
                        className="px-4 py-2 min-h-[40px] text-sm font-medium bg-[#1B3B6F] text-white rounded-md hover:bg-[#142D56] cursor-pointer"
                      >
                        Submit First Suggestion
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          disabled={seeding}
                          onClick={() => void handleSeedDocket()}
                          className="px-4 py-2 min-h-[40px] text-sm font-medium bg-[#EFECE4] border border-[#DFDBD2] text-[#1C1917] rounded-md hover:border-[#1B3B6F] cursor-pointer"
                        >
                          {seeding
                            ? 'Populating...'
                            : 'Populate Sample Municipal Docket'}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className={appSettings.compactDensity ? 'space-y-2.5' : 'space-y-4'}>
                {filteredSuggestions.map((item) => {
                  const isEndorsed = endorsedIds.has(item.id);
                  const isTerminal = TERMINAL_STATUSES.includes(item.status);
                  const elapsedDays = getElapsedDays(item.createdAt);
                  return (
                    <article
                      key={item.id}
                      className={`bg-white border border-[#DFDBD2] rounded-lg hover:border-[#A8A29E] transition-colors ${
                        appSettings.compactDensity ? 'p-4' : 'p-6'
                      }`}
                    >
                      {/* Unboxed Typographic Metadata Line */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E] mb-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono tabular-nums font-medium text-[#1C1917]">
                            {item.referenceCode}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{getDepartmentLabel(item.department, lang)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.neighborhood}</span>
                          {item.visibility === 'private' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-[#9A3412] font-medium">
                                <Lock className="w-3 h-3" aria-hidden="true" />
                                Private to Nodal Office
                              </span>
                            </>
                          )}
                        </div>
                        <span>{formatShortDate(item.createdAt)}</span>
                      </div>

                      {/* Title & Excerpt */}
                      <button
                        type="button"
                        onClick={() => setSelectedSuggestionId(item.id)}
                        className="text-left block w-full group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B3B6F]"
                      >
                        <h3 className="font-serif text-xl font-semibold text-[#1C1917] group-hover:text-[#1B3B6F] transition-colors mb-2">
                          {item.title}
                        </h3>
                        <p className="text-sm text-[#57534E] leading-relaxed line-clamp-2 max-w-3xl">
                          {item.description}
                        </p>
                      </button>

                      {/* Official Response Excerpt (if present) */}
                      {item.officialResponse && (
                        <div className="mt-4 pt-3.5 border-t border-[#DFDBD2] text-xs text-[#57534E] leading-relaxed">
                          <span className="font-semibold text-[#1B3B6F] mr-1.5">
                            Official Response (
                            {item.officialResponderName || 'Nodal Officer'}):
                          </span>
                          <span className="line-clamp-2 text-[#292524]">
                            {item.officialResponse}
                          </span>
                        </div>
                      )}

                      {/* Action Footer */}
                      <div className="mt-4 pt-4 border-t border-[#DFDBD2] flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-4">
                          <StatusMark status={item.status} lang={lang} />
                          <span className="text-xs text-[#57534E]">
                            {getScopeLabel(item.impactScope, lang)}
                          </span>
                          {!isTerminal && elapsedDays !== null && (
                            <span
                              className={`text-xs font-mono tabular-nums ${
                                elapsedDays > 15
                                  ? 'text-[#9A3412] font-semibold'
                                  : 'text-[#57534E]'
                              }`}
                            >
                              Day {elapsedDays} of 15 ({copy.slaLabel})
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setSelectedSuggestionId(item.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#57534E] hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <MessageSquare
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                            <span className="font-mono tabular-nums">
                              {item.commentCount}
                            </span>
                            <span>Notes</span>
                          </button>

                          {item.visibility === 'public' && (
                            <button
                              type="button"
                              disabled={
                                isTerminal || pendingEndorseId === item.id
                              }
                              onClick={() => void handleToggleEndorse(item)}
                              title={
                                isTerminal
                                  ? 'Completed or declined items are locked'
                                  : isEndorsed
                                    ? 'Remove endorsement'
                                    : 'Endorse proposal'
                              }
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                                isEndorsed
                                  ? 'bg-[#1B3B6F] border-[#1B3B6F] text-white'
                                  : 'bg-[#F8F6F1] border-[#DFDBD2] text-[#1C1917] hover:border-[#1B3B6F]'
                              }`}
                            >
                              <ThumbsUp
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                              <span>
                                {isEndorsed ? 'Endorsed' : 'Endorse'}
                              </span>
                              <span className="font-mono tabular-nums">
                                ({item.endorsementCount})
                              </span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedSuggestionId(item.id)}
                            className={`px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              inStaffPortal
                                ? 'bg-[#1B3B6F] text-white hover:bg-[#142D56]'
                                : 'bg-white border border-[#DFDBD2] text-[#1C1917] hover:border-[#1B3B6F]'
                            }`}
                          >
                            {inStaffPortal
                              ? 'Review & Triage'
                              : 'Inspect Entry'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Track Issue by Reference Code */}
        <TrackIssueSection
          suggestions={allAccessibleSuggestions}
          mySuggestions={mySuggestions}
          lang={lang}
          onInspectSuggestion={(id) => setSelectedSuggestionId(id)}
        />

        {/* Department Directory & Civic Workflow */}
        <DepartmentOverview
          suggestions={publicSuggestions}
          lang={lang}
          onSelectDepartment={handleDepartmentFilterFromDirectory}
        />

        {/* Citizen Submission Box */}
        <SubmitSuggestionForm
          user={user}
          defaultNeighborhood={preferredNeighborhood}
          defaultVisibility={appSettings.defaultVisibility}
          preselectContext={preselectContext}
          lang={lang}
          onSignIn={handleSignInResidentQuick}
          onCreated={(newId, vis) => {
            setActiveView(vis === 'private' ? 'my_ledger' : 'docket');
            setSelectedSuggestionId(newId);
          }}
        />
      </main>

      {/* Clean Institutional Footer */}
      <footer className="border-t border-[#DFDBD2] bg-white py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#57534E]">
          <div className="flex items-center gap-3">
            <KarnatakaSeal className="w-7 h-7 shrink-0" />
            <div>
              <span className="font-serif text-sm font-semibold text-[#1C1917] mr-2">
                {copy.portalTitle}
              </span>
              <span>
                Centre for e-Governance (CeG) · Helpline 1902 · Support:
                pm.webportal@karnataka.gov.in
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#app-directory-section"
              onClick={(e) => {
                e.preventDefault();
                handleNavigateSection('app-directory-section');
              }}
              className="hover:text-[#1C1917] hover:underline underline-offset-4"
            >
              {copy.navApps}
            </a>
            <a
              href="#docket-section"
              onClick={(e) => {
                e.preventDefault();
                handleNavigateSection('docket-section', 'docket');
              }}
              className="hover:text-[#1C1917] hover:underline underline-offset-4"
            >
              {copy.navDocket}
            </a>
            <a
              href="#departments-section"
              onClick={(e) => {
                e.preventDefault();
                handleNavigateSection('departments-section');
              }}
              className="hover:text-[#1C1917] hover:underline underline-offset-4"
            >
              {copy.navDepartments}
            </a>
            <a
              href="#submit-section"
              onClick={(e) => {
                e.preventDefault();
                handleNavigateSection('submit-section');
              }}
              className="hover:text-[#1C1917] hover:underline underline-offset-4"
            >
              {copy.navSubmit}
            </a>
          </div>
        </div>
      </footer>

      {/* Inspection & Staff Triage Modal */}
      {selectedSuggestion && (
        <SuggestionDetailModal
          suggestion={selectedSuggestion}
          user={user}
          isAdmin={inStaffPortal}
          isEndorsed={endorsedIds.has(selectedSuggestion.id)}
          lang={lang}
          onClose={() => setSelectedSuggestionId(null)}
          onToggleEndorse={handleToggleEndorse}
          onSignIn={handleSignInResidentQuick}
        />
      )}

      {/* App Settings, Account & Logout Modal */}
      {showSettingsModal && user && (
        <AppSettingsModal
          user={user}
          isAdmin={isAdmin}
          portalMode={portalMode}
          mySuggestions={mySuggestions}
          endorsedCount={endorsedIds.size}
          appSettings={appSettings}
          onUpdateAppSettings={handleUpdateAppSettings}
          onSwitchPortal={handleSwitchPortal}
          onUpdatedNeighborhood={(ward) => setPreferredNeighborhood(ward)}
          onSignOut={handleSignOut}
          onSwitchAccount={handleSwitchAccount}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {/* Two-Portal Login Modal */}
      {showPortalModal && (
        <PortalLoginModal
          user={user}
          isAdmin={isAdmin}
          initialWarningUid={staffWarningUid}
          onClose={() => setShowPortalModal(false)}
          onLoginForPortal={handleLoginForPortal}
          onSwitchToResident={() => {
            setPortalMode('resident');
            setActiveView('docket');
            setShowPortalModal(false);
          }}
          onSignOut={handleSignOut}
        />
      )}

      {/* Authorized Municipal Staff Directory Modal */}
      {showStaffDirModal && user && isAdmin && (
        <StaffDirectoryModal
          user={user}
          onClose={() => setShowStaffDirModal(false)}
        />
      )}
    </div>
  );
}
